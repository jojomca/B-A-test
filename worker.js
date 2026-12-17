import { SEED_PACKS, SEED_IMGS } from './seed.js';
// Incro on Cloudflare Workers.
// - Static files from ./public
// - /ws      realtime sync for live games (rooms/<code>, vault/<secret>, img/<id>)
// - /api/*   accounts and question packs
// - /img/<id> pictures (question pictures and pack covers)
// One Durable Object ("Hub") holds everything.

const ROOTS = new Set(['rooms', 'vault', 'img']);
const MAX_MSG = 600 * 1024; // room for one picture (shrunk to ~400 KB in the browser)
const LIMITS = { packsPerUser: 50, questions: 200, q: 300, a: 80, title: 60, desc: 200 };
const ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
const NAME_RE = /^[A-Za-z0-9_.-]{3,24}$/;

const parts = p => String(p || '').split('/').filter(Boolean);
const clean = v => (v === undefined ? null : JSON.parse(JSON.stringify(v)));
const okPath = ks => ks.length >= 2 && ROOTS.has(ks[0]) && ks.every(k => ID_RE.test(k));
const overlap = (a, b) => a === b || a.startsWith(b + '/') || b.startsWith(a + '/');
const json = (v, status = 200) => new Response(JSON.stringify(v), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const fail = (msg, status = 400) => Object.assign(new Error(msg), { status });
const rid = (n = 16) => { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map(b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join(''); };
async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
const str = (v, max) => String(v ?? '').trim().slice(0, max);
const imgId = v => (typeof v === 'string' && ID_RE.test(v) ? v : null);

export class Hub {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env || {};
    this.cache = new Map();
    this.fails = new Map();
    if (typeof WebSocketRequestResponsePair !== 'undefined') {
      ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    }
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (request.headers.get('Upgrade') === 'websocket') {
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      this.onConnect(server);
      return new Response(null, { status: 101, webSocket: client });
    }
    if (url.pathname.startsWith('/img/')) return this.serveImg(url.pathname.slice(5));
    if (url.pathname.startsWith('/api/')) {
      try { return await this.api(request, url); }
      catch (e) { return json({ error: e.message || 'Something went wrong' }, e.status || 500); }
    }
    return new Response('Not found', { status: 404 });
  }

  /* ---------------- pictures ---------------- */
  async serveImg(id) {
    if (!ID_RE.test(id)) return new Response('Not found', { status: 404 });
    const v = this.cache.get('img/' + id) ?? await this.ctx.storage.get('img/' + id);
    const m = typeof v === 'string' && v.match(/^data:(image\/[a-z+.-]+);base64,(.+)$/);
    if (!m && SEED_IMGS[id]) return new Response(null, { status: 302, headers: { location: SEED_IMGS[id], 'cache-control': 'public, max-age=86400' } });
    if (!m) return new Response('Not found', { status: 404 });
    const bin = atob(m[2]); const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Response(bytes, { headers: { 'content-type': m[1], 'cache-control': 'public, max-age=31536000, immutable' } });
  }

  /* ---------------- accounts + packs ---------------- */
  admins() { return String(this.env.ADMINS || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean); }

  async auth(req) {
    const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
    if (!token || !ID_RE.test(token)) return null;
    const s = await this.ctx.storage.get('s:' + token);
    if (!s || s.exp < Date.now()) return null;
    const u = await this.ctx.storage.get('u:' + s.u);
    if (!u) return null;
    return { key: s.u, name: u.name, token, admin: this.admins().includes(s.u) };
  }

  async session(key) {
    const token = rid(32);
    await this.ctx.storage.put('s:' + token, { u: key, exp: Date.now() + 1000 * 60 * 60 * 24 * 180 });
    return token;
  }

  async api(req, url) {
    const path = url.pathname.slice(5).split('/').filter(Boolean);
    const method = req.method;
    let body = {};
    if (method === 'POST' || method === 'PUT') {
      const raw = await req.text();
      if (raw.length > 200000) throw fail('That is too much data.', 413);
      try { body = raw ? JSON.parse(raw) : {}; } catch { throw fail('Bad request'); }
    }
    const user = await this.auth(req);
    const me = user ? { name: user.name, admin: user.admin } : null;
    const [a, b, c] = path;

    if (a === 'register' && method === 'POST') {
      const name = str(body.name, 24), pass = String(body.pass || '');
      if (!NAME_RE.test(name)) throw fail('Usernames need 3–24 letters, numbers, dots, dashes or underscores.');
      if (!/^[a-f0-9]{64}$/.test(pass)) throw fail('Bad request');
      const key = name.toLowerCase();
      if (await this.ctx.storage.get('u:' + key)) throw fail('That username is taken.', 409);
      const salt = rid(16);
      await this.ctx.storage.put('u:' + key, { name, salt, hash: await sha(salt + pass), created: Date.now() });
      return json({ token: await this.session(key), user: { name, admin: this.admins().includes(key) } });
    }
    if (a === 'login' && method === 'POST') {
      const key = str(body.name, 24).toLowerCase(), pass = String(body.pass || '');
      const f = (this.fails.get(key) || []).filter(t => t > Date.now() - 600000);
      if (f.length >= 10) throw fail('Too many attempts. Try again in a few minutes.', 429);
      const u = await this.ctx.storage.get('u:' + key);
      if (!u || (await sha(u.salt + pass)) !== u.hash) { f.push(Date.now()); this.fails.set(key, f); throw fail('Wrong username or password.', 401); }
      this.fails.delete(key);
      return json({ token: await this.session(key), user: { name: u.name, admin: this.admins().includes(key) } });
    }
    if (a === 'logout' && method === 'POST') {
      if (user) await this.ctx.storage.delete('s:' + user.token);
      return json({ ok: true });
    }
    if (a === 'me') return json({ user: me });

    if (a === 'packs') {
      const idx = (await this.ctx.storage.get('idx:packs')) || {};
      await this.seed(idx);
      if (!b && method === 'GET') {
        const q = str(url.searchParams.get('q'), 60).toLowerCase();
        const list = Object.entries(idx)
          .filter(([, p]) => p.public && p.count > 0 && (!q || p.title.toLowerCase().includes(q) || p.owner.toLowerCase().includes(q)))
          .map(([id, p]) => ({ id, ...p, ownerKey: undefined }))
          .sort((x, y) => (y.featured ? 1 : 0) - (x.featured ? 1 : 0) || (y.plays || 0) - (x.plays || 0) || y.updated - x.updated)
          .slice(0, 60);
        return json({ packs: list });
      }
      if (b === 'mine' && method === 'GET') {
        if (!user) throw fail('Please log in.', 401);
        const list = Object.entries(idx).filter(([, p]) => p.ownerKey === user.key)
          .map(([id, p]) => ({ id, ...p, ownerKey: undefined }))
          .sort((x, y) => y.updated - x.updated);
        return json({ packs: list });
      }
      if (!b && method === 'POST') {
        if (!user) throw fail('Please log in.', 401);
        const mine = Object.values(idx).filter(p => p.ownerKey === user.key).length;
        if (mine >= LIMITS.packsPerUser) throw fail(`You can have up to ${LIMITS.packsPerUser} packs.`);
        const pack = this.sanitize({ title: body.title || 'Untitled pack', public: true }, null);
        Object.assign(pack, { id: rid(10), owner: user.name, ownerKey: user.key, created: Date.now(), plays: 0, featured: false });
        await this.savePack(pack, idx);
        return json({ pack: { ...pack, ownerKey: undefined } });
      }
      if (!ID_RE.test(b || '')) throw fail('Not found', 404);
      const pack = await this.ctx.storage.get('p:' + b);
      const can = !!(pack && user && (pack.ownerKey === user.key || user.admin));
      if (!pack || (!pack.public && !can)) throw fail('This pack does not exist or is private.', 404);
      if (!c && method === 'GET') return json({ pack: { ...pack, ownerKey: undefined }, canEdit: can });
      if (c === 'play' && method === 'POST') {
        pack.plays = (pack.plays || 0) + 1;
        await this.savePack(pack, idx, true);
        return json({ ok: true });
      }
      if (!can) throw fail('Only the owner can change this pack.', 403);
      if (!c && method === 'PUT') {
        const next = this.sanitize(body, pack);
        if (user.admin && typeof body.featured === 'boolean') next.featured = body.featured;
        await this.savePack(next, idx);
        return json({ pack: { ...next, ownerKey: undefined }, canEdit: true });
      }
      if (!c && method === 'DELETE') {
        await this.ctx.storage.delete('p:' + b);
        delete idx[b];
        await this.ctx.storage.put('idx:packs', idx);
        return json({ ok: true });
      }
    }
    throw fail('Not found', 404);
  }

  async seed(idx) {
    for (const sp of SEED_PACKS) {
      const v = sp.version || 1, done = await this.ctx.storage.get('seed:' + sp.id);
      if (done && done >= v) continue;
      const qs = sp.questions.map(([q, a, img, credit], i) => ({ id: sp.id + i, q, a, img: img || null, credit: img ? credit || null : null }));
      const old = done ? await this.ctx.storage.get('p:' + sp.id) : null;
      if (!done && !idx[sp.id]) {
        const pack = this.sanitize({ title: sp.title, desc: sp.desc, public: true, questions: qs }, null);
        Object.assign(pack, { id: sp.id, owner: 'Incro', ownerKey: 'incro', created: Date.now(), plays: 0, featured: true });
        await this.savePack(pack, idx);
      } else if (old) {
        // update: add new questions, add pictures where a question still has none
        const have = new Map(old.questions.map(q => [q.id, q]));
        const merged = old.questions.map(q => {
          const n = qs.find(x => x.id === q.id);
          return n && !q.img && n.img ? { ...q, img: n.img, credit: n.credit } : q;
        });
        for (const n of qs) if (!have.has(n.id)) merged.push(n);
        const next = this.sanitize({ questions: merged }, old);
        await this.savePack(next, idx, true);
      }
      await this.ctx.storage.put('seed:' + sp.id, v);
    }
  }

  sanitize(body, old) {
    const p = old ? { ...old } : {};
    if ('title' in body) p.title = str(body.title, LIMITS.title) || 'Untitled pack';
    if ('desc' in body) p.desc = str(body.desc, LIMITS.desc);
    if ('cover' in body) p.cover = imgId(body.cover);
    if ('public' in body) p.public = !!body.public;
    if ('questions' in body && Array.isArray(body.questions)) {
      p.questions = body.questions.slice(0, LIMITS.questions).map(q => ({
        id: imgId(q && q.id) || rid(8), q: str(q && q.q, LIMITS.q), a: str(q && q.a, LIMITS.a), img: imgId(q && q.img),
        credit: imgId(q && q.img) ? (str(q && q.credit, 160) || null) : null
      })).filter(q => q.q && q.a);
    }
    p.questions = p.questions || [];
    p.desc = p.desc || '';
    p.cover = p.cover || null;
    p.updated = Date.now();
    return p;
  }

  async savePack(p, idx, keepUpdated) {
    if (keepUpdated && idx[p.id]) p.updated = idx[p.id].updated;
    await this.ctx.storage.put('p:' + p.id, p);
    idx[p.id] = {
      title: p.title, owner: p.owner, ownerKey: p.ownerKey, cover: p.cover || null, count: p.questions.length,
      public: !!p.public, featured: !!p.featured, plays: p.plays || 0, updated: p.updated, desc: (p.desc || '').slice(0, 120)
    };
    await this.ctx.storage.put('idx:packs', idx);
  }

  /* ---------------- realtime tree ---------------- */
  onConnect(ws) {
    this.ctx.acceptWebSocket(ws);
    ws.serializeAttachment({ subs: {} });
    ws.send(JSON.stringify({ t: 'time', now: Date.now() }));
  }

  async shard(key) {
    if (!this.cache.has(key)) {
      const v = await this.ctx.storage.get(key);
      this.cache.set(key, v === undefined ? null : v);
    }
    return this.cache.get(key);
  }

  async read(ks) {
    let n = await this.shard(ks[0] + '/' + ks[1]);
    for (const k of ks.slice(2)) {
      if (n == null || typeof n !== 'object') return null;
      n = n[k];
    }
    return n === undefined ? null : n;
  }

  async write(ks, v) {
    const key = ks[0] + '/' + ks[1];
    let root = await this.shard(key);
    if (ks.length === 2) root = v;
    else {
      if (root == null || typeof root !== 'object') root = {};
      let n = root;
      for (let i = 2; i < ks.length - 1; i++) {
        if (n[ks[i]] == null || typeof n[ks[i]] !== 'object') n[ks[i]] = {};
        n = n[ks[i]];
      }
      const last = ks[ks.length - 1];
      if (v === null) delete n[last];
      else n[last] = v;
    }
    this.cache.set(key, root);
    if (root == null) await this.ctx.storage.delete(key);
    else await this.ctx.storage.put(key, root);
  }

  async webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > MAX_MSG) return;
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    const att = ws.deserializeAttachment() || { subs: {} };
    try {
      if (m.t === 'sub') {
        const ks = parts(m.p);
        if (!okPath(ks)) throw new Error('bad path');
        att.subs[m.id] = ks.join('/');
        ws.serializeAttachment(att);
        ws.send(JSON.stringify({ t: 'val', id: m.id, v: await this.read(ks) }));
      } else if (m.t === 'unsub') {
        delete att.subs[m.id];
        ws.serializeAttachment(att);
      } else if (m.t === 'get') {
        const ks = parts(m.p);
        if (!okPath(ks)) throw new Error('bad path');
        ws.send(JSON.stringify({ t: 'ack', rid: m.rid, v: await this.read(ks), now: Date.now() }));
      } else if (m.t === 'set' || m.t === 'update') {
        const base = parts(m.p);
        const ops = m.t === 'set'
          ? [[base, m.v]]
          : Object.entries(m.o || {}).map(([k, v]) => [base.concat(parts(k)), v]);
        for (const [ks] of ops) if (!okPath(ks)) throw new Error('bad path');
        for (const [ks, v] of ops) await this.write(ks, clean(v));
        ws.send(JSON.stringify({ t: 'ack', rid: m.rid, now: Date.now() }));
        await this.broadcast(ops.map(([ks]) => ks.join('/')));
      }
    } catch (e) {
      if (m && m.rid) ws.send(JSON.stringify({ t: 'ack', rid: m.rid, err: String(e && e.message || e) }));
    }
  }

  async broadcast(paths) {
    for (const ws of this.ctx.getWebSockets()) {
      const att = ws.deserializeAttachment();
      if (!att || !att.subs) continue;
      for (const [id, sp] of Object.entries(att.subs)) {
        if (!paths.some(p => overlap(p, sp))) continue;
        try { ws.send(JSON.stringify({ t: 'val', id, v: await this.read(parts(sp)) })); } catch {}
      }
    }
  }

  async webSocketClose(ws, code) { try { ws.close(code, 'bye'); } catch {} }
  async webSocketError(ws) { try { ws.close(1011, 'error'); } catch {} }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/ws' || url.pathname.startsWith('/api/') || url.pathname.startsWith('/img/')) {
      return env.HUB.get(env.HUB.idFromName('incro')).fetch(request);
    }
    return env.ASSETS.fetch(request);
  }
};

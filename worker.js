// Incro realtime hub for Cloudflare Workers.
// Static files come from ./public. Phones and the projector connect to /ws.
// One Durable Object ("Hub") keeps a small JSON tree (rooms/<code>, vault/<key>)
// and pushes every change to the devices that are subscribed to it.

const ROOTS = new Set(['rooms', 'vault', 'img']);
const MAX_MSG = 600 * 1024; // room for one picture (shrunk to ~400 KB in the browser)
const parts = p => String(p || '').split('/').filter(Boolean);
const clean = v => (v === undefined ? null : JSON.parse(JSON.stringify(v)));
const okPath = ks => ks.length >= 2 && ROOTS.has(ks[0]) && ks.every(k => /^[A-Za-z0-9_-]{1,64}$/.test(k));
const overlap = (a, b) => a === b || a.startsWith(b + '/') || b.startsWith(a + '/');

export class Hub {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.cache = new Map();
    // keep-alive pings are answered without waking the object
    if (typeof WebSocketRequestResponsePair !== 'undefined') {
      ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    }
  }

  async fetch(request) {
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('Expected a WebSocket', { status: 426 });
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.onConnect(server);
    return new Response(null, { status: 101, webSocket: client });
  }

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

  // writes one value; null deletes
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

  async webSocketClose(ws, code) {
    try { ws.close(code, 'bye'); } catch {}
  }
  async webSocketError(ws) {
    try { ws.close(1011, 'error'); } catch {}
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/ws') {
      const hub = env.HUB.get(env.HUB.idFromName('incro'));
      return hub.fetch(request);
    }
    return env.ASSETS.fetch(request);
  }
};

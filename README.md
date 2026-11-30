# Incro · Business & Arts

A bluffing game for game nights. The projector shows the game, and every player plays on their own phone after scanning a QR code. Everything runs on Cloudflare. No other service or account is needed.

## Files

```
public/index.html   The whole app (projector, phones, host remote)
public/ba-logo.png  Put the B&A logo here (optional)
worker.js           Cloudflare Worker + Durable Object that syncs phones and projector
wrangler.jsonc      Cloudflare config
```

## One-time setup on Cloudflare (about 5 minutes)

1. Cloudflare dashboard → **Workers & Pages** → **Create** → **Workers** tab → **Import a repository**.
2. Pick `jojomca/B-A-test`. Project name: **incro** (it must match `name` in `wrangler.jsonc`).
3. Leave the build command empty. Deploy command: `npx wrangler deploy` (the default). Click **Deploy**.
4. Your game is live at `https://incro.<your-subdomain>.workers.dev`. Every push to `main` deploys again automatically.
5. You can delete the old **Pages** project `b-a-test`. It can't run the sync part.

Free plan is enough: the Durable Object uses the SQLite storage that is included on the free tier.

## Running the event

1. Open the site on the projector computer and choose a **host key**. It protects your question bank. Use the same key next time to get the same questions back (they're stored on Cloudflare, so any computer works).
2. Write questions in advance. On the night, pick 4, 8 or 12, turn ×2 on for any of them, and choose timer on or off.
3. **Open room.** Players scan the QR code and type their name (12 max).
4. Click **Host panel** and scan its QR code with *your own* phone to open the **host remote**. There you can edit or reject fakes, toggle ×2, edit or add upcoming questions and move the game on privately.

### Rules built in
- The real answer is blocked automatically, including near matches ("a glazier", "Glazer").
- A fake someone else already wrote is blocked.
- Host moderation is optional. If the host does nothing, fakes go up automatically.
- Timer on: 40 s for everyone after the first fake is locked in, 30 s after the first guess. When everyone is in, the game moves on after a short countdown.
- +3 for finding the truth, +2 per player who picks your fake. Doubled on ×2 questions.
- If a phone loses connection (screen lock, Wi-Fi drop), it reconnects by itself and keeps its answer.

## Try it without the server
Add `?mock=1` to the address. Every extra tab on the join link becomes a separate player.

## Note
The projector computer runs the game. Keep that tab open; if it's closed, reopen the site and the game resumes where it was.

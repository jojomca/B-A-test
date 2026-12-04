# Incro

A free bluffing party game. One big screen, everyone plays on their phone. Anyone can create their own question packs, share them publicly or keep them private. Runs entirely on Cloudflare.

## How a game works

1. Open the site on a TV or projector, click **Choose a pack**, pick a pack and the game settings, then **Open room**.
2. Players scan the QR code (or type the room code on the home page) and enter their name.
3. The first player who joined is the **game leader**: their phone has the "Start the game" button and can skip waiting.
4. Everyone writes a fake answer. As soon as everyone is in, all answers appear. Players pick the truth.
5. Reveal, scoreboard and next question follow automatically. The final results are a staged reveal with confetti.

Points: +3 for finding the truth, +2 for every player who picks your fake. ×2 on double questions.

## Accounts and packs

- Playing and hosting need no account. Creating packs does (username + password; there is no email reset).
- Each pack has a title, description, cover picture and up to 200 questions, each with an optional picture shown at the reveal.
- Packs are **public** by default. The owner can switch a pack to **private** at any time.
- The admin account (`incro`, set in `wrangler.jsonc` under `vars.ADMINS`) can mark public packs as **Featured**; they appear first.
- Questions from the old version (host key) can be imported into a pack in the pack editor.

## Files

```
public/index.html   The app (home, packs, projector, phones, host remote)
worker.js           Cloudflare Worker + Durable Object: live games, accounts, packs, pictures
wrangler.jsonc      Cloudflare config
```

## Deploying

The Cloudflare Worker `incro` is connected to this repo. Every push to `main` deploys automatically.

## Note

Answers of public packs are hidden in the game until the reveal, but a technically curious player could look them up through the API. Fine for a party game; don't build a pub quiz with prize money on it.

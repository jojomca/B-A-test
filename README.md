# Incro · Business & Arts

A bluffing game for game nights. The projector shows the game, and every player plays on their own phone after scanning a QR code.

## Files

```
index.html              The whole app (projector, phones, host remote)
ba-logo.png             Put the B&A logo here (optional, see below)
database.rules.json     Realtime Database rules (paste into the Firebase console)
```

## Hosting

The site runs on Cloudflare Pages, connected to this GitHub repo. Every push to `main` deploys automatically to https://b-a-test.pages.dev. In the Pages settings, leave the build command and the build output directory empty.

Firebase is used only as the live database that syncs the phones.

## Setup (about 10 minutes)

1. **Realtime Database.** In the Firebase console, open Build → Realtime Database → Create database (europe-west1). This app uses the *Realtime Database*, not Firestore.
2. **Rules.** In Realtime Database → Rules, paste the contents of `database.rules.json` and publish.
3. **Web config.** Project settings → General → Your apps → add a Web app. Copy the `firebaseConfig` values into `FIREBASE_CONFIG` at the top of the script in `index.html`, including `databaseURL`, then push. These values are not secret.
4. **Logo.** Add the B&A logo (transparent PNG) as `ba-logo.png`. If the file is missing, the app loads it from businessandarts.net. If that fails too, it shows "Business & Arts" as text.

## Running the event

1. Open the link on the projector computer and choose a **host key**. The key protects your question bank. Use the same key next time to get the same questions back.
2. Write your questions in advance (they are saved). On the night, pick 4, 8 or 12, turn ×2 on for any of them, and choose timer on or off.
3. **Open room.** Players scan the QR code and type their name (12 max).
4. Click **Host panel** on the projector and scan its QR code with *your own* phone. That opens the **host remote**. Use it to edit or reject fakes, toggle ×2, edit or add upcoming questions and move the game on, without anyone seeing the real answers on the projector.

### Rules built in
- The real answer is blocked automatically, including near matches ("a glazier", "Glazer"). The player sees "too close to the real answer".
- A fake that someone else already wrote is blocked: "Someone already wrote that one".
- Host moderation is optional. If the host does nothing, the fakes go up automatically.
- Timer on: 40 s for everyone after the first fake is locked in, and 30 s after the first guess. When everyone is in, the game moves on after a short countdown (5 s / 3 s).
- Points: +3 for finding the truth, +2 for each player who picks your fake. Both are doubled on ×2 questions.
- You can't vote for your own fake.

## Try it without Firebase
Open https://b-a-test.pages.dev/?mock=1. Every other browser tab on the join link becomes a separate player.

## Security note
Anyone who can open the browser dev tools could write to the database directly. Your question bank is stored under a hidden path derived from the host key, so players can't list it. That is fine for a student event, but don't reuse an important password as the host key.

# Velvet Night: Telegram two-phone game

Two people, two phones, one shared room. Everything runs from a single Node file with no dependencies (Node 18+).

## What you need
- Your Telegram bot (made with @BotFather). You need its **token** and **username**.
- A free host with a public **https** address (Telegram requires https). Steps below use Render.
- A free GitHub account.

## Step 1: Get your bot details
1. In Telegram open @BotFather, send `/mybots`, pick your bot.
2. Tap **API Token** and copy it. Keep it private. If it ever leaks, use **Revoke current token**.
3. Note the bot's username (for example `VelvetNightBot`).

## Step 2: Put the project on GitHub
1. Create a new **private** repository at github.com/new.
2. Upload these files (Add file > Upload files): `server.js`, `questions.js`, `package.json`, the `public` folder (with `index.html`), and this README. Do NOT upload `.env.example` with real values.

## Step 3: Deploy on Render
1. Go to render.com, sign in with GitHub, choose **New > Web Service**, select your repo.
2. Settings: Runtime **Node**, Build Command `npm install` (or leave blank), Start Command `node server.js`, Instance type **Free** (or paid, see notes).
3. Add Environment Variables: `BOT_TOKEN` (your token), `BOT_USERNAME` (your bot username, no @).
4. Create the service. When it finishes, copy its URL (like `https://velvet-night-xxxx.onrender.com`).
5. Add one more variable: `BASE_URL` = that URL (no trailing slash). Save; Render redeploys.
6. Open `https://your-url/health`. You should see `{"ok":true,...}`. In the Render logs you should see `Bot online as @YourBot`.

## Step 4: Play
1. Both of you open your bot in Telegram and send `/start`.
2. Confirm 18+ (the bot asks), then tap **Play Velvet Night**.
3. Player 1 taps **Create a room**, then **Send to partner**. Player 2 taps the link, confirms 18+, and taps Play. (Or Player 2 types the 5-letter code under **Join**.)
4. Player 1 picks the heat level and taps **Start the night**.

## How a turn works
1. The active player taps **Ask me a truth** and picks a reply. "Whisper" plays "Ooh la la", any "Yes..." plays "Wowh" (on both phones).
2. The partner judges. **Satisfied** = +5 points. **Not convinced** = a dare (the player can skip it).
3. Rewards (own points only): 10 = 1 minute of deep kissing (with timer), 20 = deep tissue massage, 30 = lovely mouth work, 100 = steamy whole night.

## Quick local test (optional, on a computer with Node 18+)
```
node server.js            # open http://localhost:3000 in two browser windows, use different names
```
Without BOT_TOKEN set, browser play is allowed for testing. With BOT_TOKEN set, only real Telegram users can play.

To test with the real bot from your computer, use a tunnel such as ngrok (`ngrok http 3000`) and run:
```
BOT_TOKEN=... BASE_URL=https://xxxx.ngrok-free.app BOT_USERNAME=YourBot node server.js
```

## Good to know
- Rooms live in memory. If the server restarts or sleeps, active rooms are lost and players just create a new one. Render's free tier sleeps after ~15 minutes idle and takes about a minute to wake; a paid instance or Railway/Fly avoids this.
- Run **one** instance only (the bot uses long polling; two copies fight over messages).
- The server checks Telegram's signed login data, so nobody can pretend to be another user.
- Telegram and app stores can restrict adult bots. The 18+ confirmation is built in; keep content suggestive rather than explicit.
- To change questions, dares or prizes, edit `questions.js`.

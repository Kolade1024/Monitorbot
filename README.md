# Reddit Monitor Bot

A real-time Node.js service that watches your favorite subreddits for freelance/web dev/remote job leads, filters them with a lightweight AI scoring system, and sends instant Telegram alerts while offering a password-protected dashboard to manage everything.

## Features

- 🔍 Monitors `/new` feeds for any number of subreddits (poll interval configurable, default 10s).
- 🧠 Post-filtering AI heuristic layer that scores titles/body text against hiring signals before alerting.
- 🏷️ Keyword + optional flair filters managed live from the dashboard.
- 🚨 Telegram push alerts with subreddit, flair, author, permalink, timestamp, and matched keyword summary.
- 📊 Web dashboard (`/dashboard`) with login, live bot status, start/stop controls, and CRUD for subreddits/keywords/flairs.
- 🗄️ SQLite data store (subreddits, keywords, flairs, bot settings, user sessions, notification history).
- 🔐 Local username/password auth persisted via bcrypt + server-side sessions.
- 🛡️ Structured logging (console + rotating file) and health-check script for quick diagnostics.

## Tech Stack

- **Backend:** Node.js + Express
- **Database:** SQLite using `better-sqlite3`
- **Reddit API:** Official OAuth via `snoowrap`
- **Alerts:** Telegram Bot API
- **Scheduler:** Lightweight async loop with configurable interval
- **Frontend:** Vanilla HTML/CSS/JS dashboard served by Express

## Prerequisites

- Node.js 18+
- npm 9+
- SQLite (bundled with the project via `better-sqlite3`)

## Quick Start

```bash
# Install dependencies
npm install

# Copy environment template and fill in secrets
# (use `copy .env.example .env` on Windows PowerShell)
cp .env.example .env

# Create the initial admin user (reads ADMIN_* from .env)
npm run setup:admin

# Run in development (w/ nodemon)
npm run dev

# Or run in production mode
npm start
```

The server listens on `http://localhost:4000` by default. Visit `/login.html`, sign in with your admin credentials, and you’ll be redirected to `/dashboard`.

### Environment Variables

| Variable | Description |
| --- | --- |
| `PORT` | HTTP port (default 4000) |
| `SESSION_SECRET` | Any long random string for session signing |
| `DATABASE_FILE` | Path to SQLite DB (default `./data/bot.db`) |
| `POLL_INTERVAL_MS` | Global poll interval in milliseconds (default 10000) |
| `REDDIT_CLIENT_ID` | OAuth client ID from Reddit app |
| `REDDIT_CLIENT_SECRET` | OAuth secret from Reddit app |
| `REDDIT_USERNAME` / `REDDIT_PASSWORD` | Bot account credentials used for script-type app |
| `USER_AGENT` | Custom user-agent string required by Reddit |
| `TELEGRAM_BOT_TOKEN` | Token from BotFather |
| `TELEGRAM_CHAT_IDS` | Comma-separated list of chat IDs to notify |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | Bootstrap credentials consumed by `npm run setup:admin` |
| `LOG_LEVEL` | `error`, `warn`, `info`, etc. (default `info`) |

### Getting Reddit Credentials
1. Visit [https://www.reddit.com/prefs/apps](https://www.reddit.com/prefs/apps) and create a **script** application.
2. Set the redirect URI to something like `http://localhost:4000/auth/reddit` (not used but required).
3. Copy the generated client ID (under the app name) and client secret.
4. Use a dedicated Reddit account; don’t reuse your personal one.

### Creating a Telegram Bot
1. Talk to **@BotFather** and run `/newbot`.
2. Follow the prompts to name your bot and receive the API token.
3. Start a chat with your bot (or add it to a group) and send any message.
4. Use a helper like [IDBot](https://t.me/myidbot) or browser dev tools to get the chat ID, then place it in `TELEGRAM_CHAT_IDS` (comma-separated if multiple).

## Dashboard Walkthrough

1. Sign in at `/login.html` with the admin user you created.
2. Use the Subreddit/Keyword/Flair panels to manage filters (duplicates are rejected).
3. Start or stop the bot, or adjust the poll interval from the status card.
4. Status indicators show whether the bot loop is running and the timestamp of the last check.

## Deployment Tips

### Render.com/Railway.app
- Add your environment variables in the dashboard UI.
- Use `npm install` → `npm run setup:admin` (one-off job) → `npm start`.
- Persist the `data/` and `logs/` directories via a persistent disk/volume to keep the SQLite DB and session store.

### VPS / Docker
- Copy the repo to the server, set the `.env`, and run `npm install` followed by `npm start` under a process manager (PM2/systemd/Docker).
- Ensure ports 80/443 proxy to the Node.js port via nginx/Caddy.
- Schedule `npm run check` in cron for lightweight smoke tests.

## Verification

A minimal health script ensures dependencies and the SQLite schema are reachable:

```bash
npm run check
```

Warnings appear for missing Reddit/Telegram credentials (expected before you configure secrets). Any database/schema issue will fail the script with a non-zero exit code.

## Next Steps

- Integrate a true LLM or embedding-powered classifier inside `filterService.js` for deeper vetting.
- Add email/Webhook targets alongside Telegram.
- Hook into worker queues for higher polling throughput.

Enjoy the leads! 🚀

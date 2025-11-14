const path = require('path');
const dotenv = require('dotenv');

const envFile = path.resolve(process.cwd(), '.env');
dotenv.config({ path: envFile });

const parseChatIds = (value = '') =>
  value
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);

module.exports = {
  port: Number(process.env.PORT) || 4000,
  sessionSecret: process.env.SESSION_SECRET || 'change-me',
  databaseFile: process.env.DATABASE_FILE || path.resolve(process.cwd(), 'data', 'bot.db'),
  pollIntervalMs: Number(process.env.POLL_INTERVAL_MS) || 10000,
  reddit: {
    clientId: process.env.REDDIT_CLIENT_ID,
    clientSecret: process.env.REDDIT_CLIENT_SECRET,
    username: process.env.REDDIT_USERNAME,
    password: process.env.REDDIT_PASSWORD,
    userAgent: process.env.USER_AGENT || 'RedditMonitorBot/1.0'
  },
  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN,
    chatIds: parseChatIds(process.env.TELEGRAM_CHAT_IDS || '')
  },
  defaultAdmin: {
    username: process.env.ADMIN_USERNAME || 'admin',
    password: process.env.ADMIN_PASSWORD || 'changeMe123'
  },
  logLevel: process.env.LOG_LEVEL || 'info'
};

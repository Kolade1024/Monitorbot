const path = require('path');
const Database = require('better-sqlite3');
const config = require('../config/env');
const logger = require('../utils/logger');

const dbFile = path.isAbsolute(config.databaseFile)
  ? config.databaseFile
  : path.resolve(process.cwd(), config.databaseFile);

const db = new Database(dbFile);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

const initialize = () => {
  logger.info('Running database migrations');

  db.prepare(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `).run();

  db.prepare(`
    CREATE TABLE IF NOT EXISTS subreddits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      last_post_fullname TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `).run();

  db.prepare(`
    CREATE TABLE IF NOT EXISTS keywords (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phrase TEXT UNIQUE NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `).run();

  const defaultKeywords = [
    'freelance',
    'developer',
    'web developer',
    'javascript',
    'react',
    'node.js',
    'remote',
    'tutor',
    'web development',
    'contract',
    'saas'
  ];

  const insertKeyword = db.prepare(
    'INSERT INTO keywords (phrase) VALUES (@phrase) ON CONFLICT(phrase) DO NOTHING'
  );
  defaultKeywords.forEach((phrase) => insertKeyword.run({ phrase }));

  db.prepare(`
    CREATE TABLE IF NOT EXISTS flairs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `).run();

  db.prepare(`
    CREATE TABLE IF NOT EXISTS bot_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      poll_interval_ms INTEGER DEFAULT 10000,
      bot_enabled INTEGER DEFAULT 1,
      last_check_time TEXT
    );
  `).run();

  db.prepare(`
    INSERT INTO bot_settings (id, poll_interval_ms, bot_enabled)
    VALUES (1, @interval, 1)
    ON CONFLICT(id) DO NOTHING;
  `).run({ interval: config.pollIntervalMs });

  db.prepare(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reddit_id TEXT UNIQUE NOT NULL,
      subreddit TEXT NOT NULL,
      title TEXT NOT NULL,
      author TEXT,
      flair TEXT,
      url TEXT,
      created_utc INTEGER,
      notified_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `).run();
};

initialize();

module.exports = db;

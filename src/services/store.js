const db = require('../db');

const getSubreddits = () => db.prepare('SELECT * FROM subreddits ORDER BY name ASC').all();
const addSubreddit = (rawName) => {
  const normalized = rawName.replace(/^r\//i, '').toLowerCase();
  return db.prepare('INSERT INTO subreddits (name) VALUES (?)').run(normalized);
};
const deleteSubreddit = (id) => db.prepare('DELETE FROM subreddits WHERE id = ?').run(id);

const getKeywords = () => db.prepare('SELECT * FROM keywords ORDER BY phrase ASC').all();
const addKeyword = (phrase) =>
  db.prepare('INSERT INTO keywords (phrase) VALUES (?)').run(phrase.trim().toLowerCase());
const deleteKeyword = (id) => db.prepare('DELETE FROM keywords WHERE id = ?').run(id);

const getFlairs = () => db.prepare('SELECT * FROM flairs ORDER BY name ASC').all();
const addFlair = (name) =>
  db.prepare('INSERT INTO flairs (name) VALUES (?)').run(name.trim());
const deleteFlair = (id) => db.prepare('DELETE FROM flairs WHERE id = ?').run(id);

const getSettings = () =>
  db.prepare('SELECT * FROM bot_settings WHERE id = 1').get();
const updateSettings = (fields) => {
  const allowed = ['poll_interval_ms', 'bot_enabled', 'last_check_time'];
  const setClauses = [];
  const params = {};
  allowed.forEach((key) => {
    if (fields[key] !== undefined) {
      setClauses.push(`${key} = @${key}`);
      params[key] = fields[key];
    }
  });

  if (!setClauses.length) return;

  const sql = `UPDATE bot_settings SET ${setClauses.join(', ')} WHERE id = 1`;
  return db.prepare(sql).run(params);
};

const markNotification = (redditId, payload) =>
  db
    .prepare(
      `INSERT INTO notifications (reddit_id, subreddit, title, author, flair, url, created_utc)
       VALUES (@reddit_id, @subreddit, @title, @author, @flair, @url, @created_utc)
       ON CONFLICT(reddit_id) DO NOTHING`
    )
    .run({ reddit_id: redditId, ...payload });

const hasNotified = (redditId) =>
  Boolean(db.prepare('SELECT 1 FROM notifications WHERE reddit_id = ?').get(redditId));

const updateLastPost = (subredditId, fullname) =>
  db.prepare('UPDATE subreddits SET last_post_fullname = ? WHERE id = ?').run(fullname, subredditId);

module.exports = {
  getSubreddits,
  addSubreddit,
  deleteSubreddit,
  getKeywords,
  addKeyword,
  deleteKeyword,
  getFlairs,
  addFlair,
  deleteFlair,
  getSettings,
  updateSettings,
  markNotification,
  hasNotified,
  updateLastPost
};

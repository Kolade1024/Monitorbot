const express = require('express');
const { ensureAuth } = require('../middleware/auth');
const store = require('../services/store');
const monitor = require('../services/redditMonitor');

const router = express.Router();

router.use(ensureAuth);

router.get('/status', (_req, res) => {
  const settings = store.getSettings();
  res.json({
    ...settings,
    running: monitor.isRunning,
    subreddits: store.getSubreddits(),
    keywords: store.getKeywords(),
    flairs: store.getFlairs()
  });
});

router.get('/subreddits', (_req, res) => {
  res.json(store.getSubreddits());
});

router.post('/subreddits', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ message: 'Name is required' });
  try {
    store.addSubreddit(name.trim());
    res.status(201).json({ message: 'Subreddit added' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/subreddits/:id', (req, res) => {
  store.deleteSubreddit(Number(req.params.id));
  res.json({ message: 'Subreddit removed' });
});

router.get('/keywords', (_req, res) => {
  res.json(store.getKeywords());
});

router.post('/keywords', (req, res) => {
  const { phrase } = req.body;
  if (!phrase) return res.status(400).json({ message: 'Keyword is required' });
  try {
    store.addKeyword(phrase.trim());
    res.status(201).json({ message: 'Keyword added' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/keywords/:id', (req, res) => {
  store.deleteKeyword(Number(req.params.id));
  res.json({ message: 'Keyword removed' });
});

router.get('/flairs', (_req, res) => {
  res.json(store.getFlairs());
});

router.post('/flairs', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ message: 'Flair is required' });
  try {
    store.addFlair(name.trim());
    res.status(201).json({ message: 'Flair added' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/flairs/:id', (req, res) => {
  store.deleteFlair(Number(req.params.id));
  res.json({ message: 'Flair removed' });
});

router.post('/bot/start', (_req, res) => {
  store.updateSettings({ bot_enabled: 1 });
  monitor.start();
  res.json({ message: 'Bot started' });
});

router.post('/bot/stop', (_req, res) => {
  store.updateSettings({ bot_enabled: 0 });
  monitor.stop();
  res.json({ message: 'Bot stopped' });
});

router.post('/settings/poll-interval', (req, res) => {
  const { pollInterval } = req.body;
  const value = Number(pollInterval);
  if (!value || value < 5000) {
    return res.status(400).json({ message: 'Poll interval must be >= 5000 ms' });
  }
  store.updateSettings({ poll_interval_ms: value });
  res.json({ message: 'Poll interval updated' });
});

module.exports = router;

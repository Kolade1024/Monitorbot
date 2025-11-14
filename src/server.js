const path = require('path');
const express = require('express');
const session = require('express-session');
const SQLiteStore = require('connect-sqlite3')(session);
const helmet = require('helmet');
const cors = require('cors');
const config = require('./config/env');
const logger = require('./utils/logger');
const { attachUser } = require('./middleware/auth');
const authRoutes = require('./routes/auth');
const apiRoutes = require('./routes/api');
const store = require('./services/store');
const monitor = require('./services/redditMonitor');

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: false
  })
);
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    store: new SQLiteStore({ db: 'sessions.db', dir: path.resolve(process.cwd(), 'data') }),
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 }
  })
);

app.use(attachUser);

app.use('/auth', authRoutes);
app.use('/api', apiRoutes);

app.use(express.static(path.resolve(process.cwd(), 'public')));

app.get('/', (req, res) => {
  if (req.session?.user) {
    return res.redirect('/dashboard.html');
  }
  return res.redirect('/login.html');
});

app.get('/dashboard', (req, res) => {
  if (!req.session?.user) {
    return res.redirect('/login.html');
  }
  res.sendFile(path.resolve(process.cwd(), 'public', 'dashboard.html'));
});

app.use((err, _req, res, _next) => {
  logger.error('Unhandled error', { error: err.message });
  res.status(500).json({ message: 'Internal server error' });
});

const startServer = () => {
  const settings = store.getSettings();
  if (settings.bot_enabled) {
    monitor.start();
  }

  app.listen(config.port, () => {
    logger.info(`Server listening on port ${config.port}`);
  });
};

startServer();

module.exports = app;

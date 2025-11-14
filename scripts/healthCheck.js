#!/usr/bin/env node
const config = require('../src/config/env');
const db = require('../src/db');
const { getSettings } = require('../src/services/store');

const issues = [];
const warnings = [];

if (!config.reddit.clientId || !config.reddit.clientSecret) {
  warnings.push('Reddit API credentials missing');
}
if (!config.telegram.botToken) {
  warnings.push('Telegram bot token missing');
}

try {
  db.prepare('SELECT 1').get();
} catch (err) {
  issues.push(`Database issue: ${err.message}`);
}

const settings = getSettings();
if (!settings) {
  issues.push('Bot settings row missing');
}

if (issues.length) {
  console.error('Health check failed:');
  issues.forEach((issue) => console.error(` - ${issue}`));
  process.exit(1);
}

warnings.forEach((warn) => console.warn(`Warning: ${warn}`));
console.log('Health check passed.');

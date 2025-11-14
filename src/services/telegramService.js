const fetch = require('node-fetch');
const config = require('../config/env');
const logger = require('../utils/logger');

const BOT_API_BASE = 'https://api.telegram.org/bot';

const sendMessage = async (text, options = {}) => {
  const token = config.telegram.botToken;
  const chatIds = config.telegram.chatIds;

  if (!token || !chatIds.length) {
    logger.warn('Telegram bot token or chat IDs missing, skipping alert');
    return;
  }

  const payload = {
    disable_web_page_preview: false,
    ...options,
    text
  };

  await Promise.all(
    chatIds.map(async (chatId) => {
      try {
        const res = await fetch(`${BOT_API_BASE}${token}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, chat_id: chatId })
        });

        if (!res.ok) {
          const errText = await res.text();
          throw new Error(`Telegram error: ${res.status} ${errText}`);
        }
      } catch (err) {
        logger.error('Failed to send Telegram message', { chatId, error: err.message });
      }
    })
  );
};

module.exports = {
  sendMessage
};

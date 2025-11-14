const snoowrap = require('snoowrap');
const config = require('../config/env');
const store = require('./store');
const telegram = require('./telegramService');
const { evaluatePost } = require('./filterService');
const logger = require('../utils/logger');

class RedditMonitor {
  constructor() {
    this.client = null;
    this.timer = null;
    this.isRunning = false;
    this.buildClient();
  }

  buildClient() {
    if (!config.reddit.clientId) {
      logger.warn('Reddit credentials not configured yet');
      return;
    }

    this.client = new snoowrap({
      userAgent: config.reddit.userAgent,
      clientId: config.reddit.clientId,
      clientSecret: config.reddit.clientSecret,
      username: config.reddit.username,
      password: config.reddit.password
    });
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    logger.info('Reddit monitor started');
    this.poll().catch((err) => logger.error('Initial poll failed', { error: err.message }));
  }

  stop() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.isRunning = false;
    logger.info('Reddit monitor stopped');
  }

  scheduleNext() {
    if (!this.isRunning) return;
    const settings = store.getSettings() || {};
    const interval = Number(settings.poll_interval_ms) || config.pollIntervalMs;
    if (this.timer) {
      clearTimeout(this.timer);
    }
    this.timer = setTimeout(() => this.poll().catch(() => null), interval);
  }

  async poll() {
    if (!this.client) {
      this.buildClient();
      if (!this.client) {
        this.scheduleNext();
        return;
      }
    }

    const settings = store.getSettings();
    if (!settings.bot_enabled) {
      logger.info('Bot disabled via settings; skipping poll');
      this.scheduleNext();
      return;
    }

    const subreddits = store.getSubreddits();
    const keywords = store
      .getKeywords()
      .map((k) => k.phrase.toLowerCase())
      .filter(Boolean);
    const flairs = store.getFlairs().map((f) => f.name.toLowerCase());

    if (!subreddits.length) {
      logger.warn('No subreddits configured yet');
      store.updateSettings({ last_check_time: new Date().toISOString() });
      this.scheduleNext();
      return;
    }

    if (!keywords.length) {
      logger.warn('No keywords configured; skipping poll');
      store.updateSettings({ last_check_time: new Date().toISOString() });
      this.scheduleNext();
      return;
    }

    try {
      for (const subreddit of subreddits) {
        await this.processSubreddit(subreddit, keywords, flairs);
      }
    } catch (err) {
      logger.error('Error during Reddit poll', { error: err.message });
    } finally {
      store.updateSettings({ last_check_time: new Date().toISOString() });
      this.scheduleNext();
    }
  }

  async processSubreddit(subreddit, keywords, flairs) {
    const redditSub = this.client.getSubreddit(subreddit.name);
    const listing = await redditSub.getNew({ limit: 25 });
    const posts = Array.isArray(listing) ? listing : listing?.data?.children || [];
    if (!posts.length) return;

    const lastSeen = subreddit.last_post_fullname;
    const matchedPosts = [];
    const newest = posts[0];
    const ordered = [...posts].reverse();

    for (const post of ordered) {
      const fullname = post.name;
      const redditId = post.id || fullname;
      if (lastSeen && fullname === lastSeen) {
        break;
      }

      const alreadySent = redditId ? store.hasNotified(redditId) : false;
      if (alreadySent) continue;

      const flairText = (post.link_flair_text || '').toLowerCase();
      const title = (post.title || '').toLowerCase();
      const body = (post.selftext || '').toLowerCase();

      const flairAllowed = !flairs.length || (flairText && flairs.includes(flairText));
      const keywordMatch = keywords.some((kw) => title.includes(kw) || body.includes(kw));

      if (keywordMatch && flairAllowed) {
        const aiDecision = evaluatePost(post, keywords);
        if (!aiDecision.allowed) {
          continue;
        }
        const permalink = this.buildPermalink(post);
        matchedPosts.push(post);
        await this.notify(post, aiDecision, permalink);
        redditId &&
          store.markNotification(redditId, {
          subreddit: post.subreddit?.display_name || subreddit.name,
          title: post.title,
          author: post.author?.name || post.author,
          flair: post.link_flair_text,
            url: permalink,
            created_utc: post.created_utc
          });
      }
    }

    if (newest) {
      store.updateLastPost(subreddit.id, newest.name);
    }

    if (matchedPosts.length) {
      logger.info(`Matched ${matchedPosts.length} posts in r/${subreddit.name}`);
    }
  }

  async notify(post, aiDecision, permalink) {
    const message = [
      `Title: ${post.title}`,
      `Subreddit: r/${post.subreddit?.display_name || post.subreddit}`,
      post.link_flair_text ? `Flair: ${post.link_flair_text}` : null,
      `Author: u/${post.author?.name || post.author}`,
      `Link: ${permalink || this.buildPermalink(post)}`,
      `Created: ${new Date(post.created_utc * 1000).toLocaleString()}`,
      aiDecision?.hits?.length ? `Matched keywords: ${aiDecision.hits.join(', ')}` : null,
      aiDecision ? `AI score: ${aiDecision.score}` : null
    ]
      .filter(Boolean)
      .join('\n');

    await telegram.sendMessage(message);
  }

  buildPermalink(post) {
    if (post.permalink) {
      return `https://www.reddit.com${post.permalink}`;
    }
    if (post.id) {
      return `https://redd.it/${post.id}`;
    }
    return 'https://www.reddit.com';
  }
}

module.exports = new RedditMonitor();

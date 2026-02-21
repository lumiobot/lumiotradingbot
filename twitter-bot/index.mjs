/**
 * LUMIO — Twitter Bot
 * Automated tweet posting for trades, skips, observations.
 * Lumio tweets in character — alien physicist degen.
 * Built by Lumio 👽
 */
import { logger } from '../scripts/utils/logger.mjs';
import { loadTemplates } from './templates/loader.mjs';

export class TwitterBot {
  constructor(config) { this.config = config; this.enabled = !!config?.apiKey; this.queue = []; this.history = []; }

  composeTweet(type, data) {
    const templates = loadTemplates(type);
    const template = templates[Math.floor(Math.random() * templates.length)];
    let tweet = template;
    for (const [k,v] of Object.entries(data)) tweet = tweet.replace(new RegExp(`\\{${k}\\}`,'g'), v);
    return tweet.length > 280 ? tweet.slice(0,277)+'...' : tweet;
  }

  async postTrade(trade) { const tweet = this.composeTweet('BUY', trade); this.queue.push({ text: tweet, type: 'BUY', timestamp: Date.now() }); await this.flush(); }
  async postSkip(skip) { const tweet = this.composeTweet('SKIP', skip); this.queue.push({ text: tweet, type: 'SKIP', timestamp: Date.now() }); await this.flush(); }
  async postDailyUpdate(stats) { const tweet = this.composeTweet('DAILY', stats); this.queue.push({ text: tweet, type: 'DAILY', timestamp: Date.now() }); await this.flush(); }
  async postEmergency(msg) { this.queue.push({ text: `⚠️ ${msg}`, type: 'EMERGENCY', timestamp: Date.now() }); await this.flush(); }

  async flush() {
    if (!this.enabled) { logger.warn('[TWITTER] Not configured'); return; }
    while (this.queue.length > 0) {
      const tweet = this.queue.shift();
      try {
        const r = await fetch('https://api.twitter.com/2/tweets', { method:'POST', headers: { 'Content-Type':'application/json', 'Authorization':`Bearer ${this.config.bearerToken}` }, body: JSON.stringify({ text: tweet.text }) });
        tweet.status = r.ok ? 'POSTED' : 'FAILED';
        this.history.push(tweet);
      } catch(e) { tweet.status = 'ERROR'; tweet.error = e.message; }
      await new Promise(r => setTimeout(r, 2000));
    }
  }
}
export default TwitterBot;

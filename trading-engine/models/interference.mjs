/**
 * LUMIO — Interference Pattern Analyzer
 * Wave physics → sentiment signal overlay.
 * When multiple independent signals align (constructive interference),
 * the probability of a move increases dramatically.
 * When they cancel (destructive), it's noise.
 * Built by Lumio 👽
 */
import { logger } from '../../scripts/utils/logger.mjs';

const CHANNELS = ['twitter', 'telegram', 'dex_volume', 'wallet_inflow', 'holder_growth'];
const CONSTRUCTIVE_THRESHOLD = 0.70;

export class InterferenceAnalyzer {
  constructor() { this.patterns = new Map(); }

  analyze(tokenMint, signals = {}) {
    const channelScores = [];
    for (const channel of CHANNELS) {
      if (signals[channel] !== undefined) {
        channelScores.push({ channel, score: Math.min(Math.max(signals[channel], -1), 1) });
      }
    }
    if (channelScores.length < 2) return { signal: 'INSUFFICIENT_DATA', interference: 0 };

    // Calculate interference pattern
    const positive = channelScores.filter(c => c.score > 0).length;
    const negative = channelScores.filter(c => c.score < 0).length;
    const avgScore = channelScores.reduce((s,c) => s + c.score, 0) / channelScores.length;
    const alignment = positive / channelScores.length;

    // Constructive = all signals pointing same direction
    // Destructive = signals canceling each other
    const constructive = alignment >= CONSTRUCTIVE_THRESHOLD && avgScore > 0.3;
    const destructive = Math.abs(avgScore) < 0.1 && channelScores.length >= 3;

    const signal = constructive ? 'CONSTRUCTIVE' : destructive ? 'DESTRUCTIVE' : 'PARTIAL';
    if (constructive) {
      logger.info(`[INTERFERENCE] 🌊 CONSTRUCTIVE on ${tokenMint.slice(0,12)} — ${positive}/${channelScores.length} positive`);
    }

    return {
      tokenMint, signal, interference: +avgScore.toFixed(4), alignment: +alignment.toFixed(4),
      channels: channelScores, constructive, destructive,
      timestamp: Date.now(),
    };
  }
}
export default InterferenceAnalyzer;

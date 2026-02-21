/**
 * LUMIO — Particle Decay Classifier
 * Particle physics → token lifecycle classification.
 * Every token follows a lifecycle: BIRTH → GROWTH → PEAK → DECAY → DEAD.
 * Like radioactive decay, the pattern is predictable with enough data.
 * Built by Lumio 👽
 */
import { logger } from '../../scripts/utils/logger.mjs';

const STAGES = ['BIRTH', 'GROWTH', 'PEAK', 'DECAY', 'DEAD'];

export class ParticleDecayClassifier {
  constructor() { this.classifications = new Map(); }

  classify(tokenMint, priceHistory, ageMinutes) {
    if (priceHistory.length < 5) return { stage: 'BIRTH', confidence: 0.5 };
    const prices = priceHistory.map(h => h.price);
    const volumes = priceHistory.map(h => h.volume);
    const maxPrice = Math.max(...prices);
    const currentPrice = prices[prices.length - 1];
    const priceFromATH = currentPrice / maxPrice;
    const recentVolTrend = this.trend(volumes.slice(-10));
    const recentPriceTrend = this.trend(prices.slice(-10));

    let stage, confidence;
    if (ageMinutes < 5) {
      stage = 'BIRTH'; confidence = 0.9;
    } else if (recentPriceTrend > 0.3 && recentVolTrend > 0) {
      stage = 'GROWTH'; confidence = 0.7 + recentPriceTrend * 0.2;
    } else if (priceFromATH > 0.85 && recentPriceTrend < 0.1 && recentPriceTrend > -0.1) {
      stage = 'PEAK'; confidence = 0.6;
    } else if (priceFromATH < 0.5 && recentPriceTrend < -0.1) {
      stage = 'DECAY'; confidence = 0.8;
    } else if (priceFromATH < 0.1 && recentVolTrend < -0.3) {
      stage = 'DEAD'; confidence = 0.9;
    } else {
      stage = priceFromATH > 0.7 ? 'GROWTH' : 'DECAY';
      confidence = 0.4;
    }

    const halfLife = stage === 'DECAY' ? this.estimateHalfLife(prices) : null;
    logger.debug(`[DECAY] ${tokenMint.slice(0,12)} — ${stage} (${(confidence*100).toFixed(0)}%)`);
    this.classifications.set(tokenMint, { stage, confidence, halfLife });
    return { tokenMint, stage, confidence: +confidence.toFixed(4), priceFromATH: +priceFromATH.toFixed(4), halfLife, timestamp: Date.now() };
  }

  trend(arr) {
    if (arr.length < 2) return 0;
    const first = arr.slice(0, Math.floor(arr.length/2));
    const second = arr.slice(Math.floor(arr.length/2));
    const avgFirst = first.reduce((s,v)=>s+v,0)/first.length;
    const avgSecond = second.reduce((s,v)=>s+v,0)/second.length;
    return avgFirst ? (avgSecond - avgFirst) / avgFirst : 0;
  }

  estimateHalfLife(prices) {
    const max = Math.max(...prices);
    const maxIdx = prices.indexOf(max);
    const half = max / 2;
    for (let i = maxIdx; i < prices.length; i++) {
      if (prices[i] <= half) return i - maxIdx;
    }
    return null;
  }
}
export default ParticleDecayClassifier;

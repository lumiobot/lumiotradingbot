/**
 * LUMIO — Quantum Tunneling Detector
 * In quantum mechanics, particles can pass through barriers
 * they classically shouldn't be able to cross.
 * 
 * In memecoins, price sometimes breaks through resistance levels
 * without the classical momentum (volume) you'd expect.
 * This is quantum tunneling — and it often precedes massive moves.
 * Built by Lumio 👽
 */
import { logger } from '../../scripts/utils/logger.mjs';

export class QuantumTunnelingDetector {
  constructor() { this.detections = []; }

  detect(tokenMint, priceHistory, resistanceLevels = []) {
    if (priceHistory.length < 20) return { signal: 'INSUFFICIENT_DATA' };

    // Auto-detect resistance if not provided
    if (resistanceLevels.length === 0) {
      resistanceLevels = this.findResistance(priceHistory);
    }

    const currentPrice = priceHistory[priceHistory.length - 1].price;
    const recentVolume = priceHistory.slice(-5).reduce((s,h) => s + h.volume, 0) / 5;
    const avgVolume = priceHistory.reduce((s,h) => s + h.volume, 0) / priceHistory.length;
    const volumeRatio = recentVolume / (avgVolume || 1);

    // Tunneling = price broke resistance WITHOUT high volume
    const brokenLevels = resistanceLevels.filter(r => currentPrice > r.price && r.testedCount >= 2);
    const isTunneling = brokenLevels.length > 0 && volumeRatio < 1.5;

    if (isTunneling) {
      logger.info(`[TUNNELING] ⚛️ Detected on ${tokenMint.slice(0,12)} — broke ${brokenLevels.length} resistance(s) with low volume`);
      this.detections.push({ tokenMint, levels: brokenLevels, volumeRatio, timestamp: Date.now() });
    }

    return {
      tokenMint, signal: isTunneling ? 'TUNNEL_DETECTED' : 'NO_TUNNEL',
      brokenLevels: brokenLevels.length, volumeRatio: +volumeRatio.toFixed(4),
      resistanceLevels, timestamp: Date.now(),
    };
  }

  findResistance(priceHistory) {
    const levels = [];
    const prices = priceHistory.map(h => h.price);
    // Simple: find prices that were touched 2+ times and rejected
    const rounded = prices.map(p => Math.round(p * 10000) / 10000);
    const counts = new Map();
    rounded.forEach(p => counts.set(p, (counts.get(p)||0)+1));
    for (const [price, count] of counts) {
      if (count >= 2) levels.push({ price, testedCount: count });
    }
    return levels.sort((a,b) => b.testedCount - a.testedCount).slice(0, 5);
  }
}
export default QuantumTunnelingDetector;

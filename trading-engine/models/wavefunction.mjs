/**
 * LUMIO — Wavefunction Collapse Trading Model
 * Quantum mechanics → memecoin entry timing.
 * Token price exists in superposition until observed (traded).
 * Goal: collapse at maximum probability density.
 * Built by Lumio 👽
 */
import { getTokenPrice, getTokenMetrics } from '../../scripts/utils/dexscreener.mjs';
import { logger } from '../../scripts/utils/logger.mjs';

const OBSERVATION_WINDOW = 60;
const MIN_DENSITY = 0.72;
const COLLAPSE_THRESHOLD = 0.85;

export class WavefunctionAnalyzer {
  constructor() { this.observations = new Map(); this.collapseHistory = []; }

  async observe(tokenMint, durationSec = OBSERVATION_WINDOW) {
    const samples = [];
    const interval = 2000;
    const iterations = Math.floor((durationSec * 1000) / interval);
    logger.info(`[WAVEFUNCTION] Observing ${tokenMint.slice(0,12)}... for ${durationSec}s`);
    for (let i = 0; i < iterations; i++) {
      try {
        const price = await getTokenPrice(tokenMint);
        const metrics = await getTokenMetrics(tokenMint);
        samples.push({
          timestamp: Date.now(), price: price.priceNative, priceUsd: price.priceUsd,
          volume: metrics.volume5m, liquidity: metrics.liquidity,
          buyPressure: metrics.buys5m / (metrics.buys5m + metrics.sells5m || 1),
          fdv: metrics.fdv,
        });
      } catch (e) { /* skip failed sample */ }
      await new Promise(r => setTimeout(r, interval));
    }
    this.observations.set(tokenMint, samples);
    return this.computeDensity(tokenMint);
  }

  computeDensity(tokenMint) {
    const samples = this.observations.get(tokenMint);
    if (!samples || samples.length < 5) return { density: 0, signal: 'INSUFFICIENT_DATA' };
    const velocities = [];
    for (let i = 1; i < samples.length; i++) {
      const dt = (samples[i].timestamp - samples[i-1].timestamp) / 1000;
      velocities.push((samples[i].price - samples[i-1].price) / dt);
    }
    const avgBP = samples.reduce((s,x) => s + x.buyPressure, 0) / samples.length;
    const recentBP = samples.slice(-5).reduce((s,x) => s + x.buyPressure, 0) / 5;
    const avgV = velocities.reduce((s,v) => s + v, 0) / velocities.length;
    const vScore = Math.min(Math.max(avgV * 1000 + 0.5, 0), 1);
    const pScore = Math.min(Math.max((recentBP - avgBP) * 5 + 0.5, 0), 1);
    const density = (vScore * 0.5) + (pScore * 0.5);
    const signal = density >= COLLAPSE_THRESHOLD ? 'COLLAPSE_BUY' : density >= MIN_DENSITY ? 'HIGH_PROBABILITY' : 'LOW_PROBABILITY';
    if (signal === 'COLLAPSE_BUY') {
      this.collapseHistory.push({ tokenMint, density, timestamp: Date.now() });
      logger.info(`[WAVEFUNCTION] 🌊 COLLAPSE on ${tokenMint.slice(0,12)} — density: ${density.toFixed(4)}`);
    }
    return { tokenMint, density: parseFloat(density.toFixed(4)), signal, samples: samples.length, latestPrice: samples[samples.length-1].priceUsd, latestFdv: samples[samples.length-1].fdv, timestamp: Date.now() };
  }
}
export default WavefunctionAnalyzer;

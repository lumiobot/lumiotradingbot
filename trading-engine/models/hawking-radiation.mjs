/**
 * LUMIO — Hawking Radiation Detector
 * Black holes evaporate via Hawking radiation — particles escaping
 * so gradually it's nearly undetectable. Same with liquidity rugs.
 * Devs drain LP in amounts too small to trigger alerts.
 * This detector catches the signature before the rug.
 * Built by Lumio 👽
 */
import { logger } from '../../scripts/utils/logger.mjs';

export class HawkingRadiationDetector {
  constructor() { this.monitors = new Map(); this.alerts = []; }

  addObservation(tokenMint, liquidityUsd, timestamp = Date.now()) {
    if (!this.monitors.has(tokenMint)) {
      this.monitors.set(tokenMint, { observations: [], initialLiquidity: liquidityUsd, status: 'MONITORING' });
    }
    const m = this.monitors.get(tokenMint);
    m.observations.push({ liquidityUsd, timestamp });
    if (m.observations.length > 120) m.observations.shift();
    return this.analyze(tokenMint);
  }

  analyze(tokenMint) {
    const m = this.monitors.get(tokenMint);
    if (!m || m.observations.length < 8) return { signal: 'INSUFFICIENT_DATA', radiation: 0 };
    const obs = m.observations;
    const totalDrain = (m.initialLiquidity - obs[obs.length-1].liquidityUsd) / m.initialLiquidity;
    let decreases = 0, maxDrop = 0;
    for (let i=1;i<obs.length;i++) {
      const change = obs[i].liquidityUsd - obs[i-1].liquidityUsd;
      if (change < 0) { decreases++; maxDrop = Math.max(maxDrop, Math.abs(change)/obs[i-1].liquidityUsd); }
    }
    const ratio = decreases / (obs.length - 1);
    const isRadiation = ratio > 0.6 && maxDrop < 0.05;
    const intensity = isRadiation ? Math.min(totalDrain / 0.30, 1.0) : 0;
    let signal = 'STABLE';
    if (isRadiation && totalDrain >= 0.30) signal = 'CRITICAL_RADIATION';
    else if (isRadiation && totalDrain >= 0.15) signal = 'RADIATION_DETECTED';
    if (signal === 'CRITICAL_RADIATION') {
      logger.error(`[HAWKING] ☢️ CRITICAL on ${tokenMint.slice(0,12)} — ${(totalDrain*100).toFixed(1)}% drained`);
      this.alerts.push({ tokenMint, totalDrain, timestamp: Date.now() });
    }
    return { tokenMint, signal, radiation: +intensity.toFixed(4), totalDrain: +totalDrain.toFixed(4), isHawkingSignature: isRadiation, timestamp: Date.now() };
  }
}
export default HawkingRadiationDetector;

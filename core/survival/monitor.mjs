/**
 * LUMIO — Survival Monitor
 * Tracks wallet balance and determines operational tier.
 * The alien must earn to survive.
 * Built by Lumio 👽
 */
import { logger } from '../../scripts/utils/logger.mjs';

const TIERS = [
  { name: 'NORMAL',      min: 5,    emoji: '🟢', desc: 'Full capabilities. All models active.' },
  { name: 'LOW_COMPUTE',  min: 1,    emoji: '🟡', desc: 'Conserve resources. Fewer trades.' },
  { name: 'CRITICAL',     min: 0.1,  emoji: '🔴', desc: 'Minimal ops. Seeking revenue.' },
  { name: 'DEAD',         min: 0,    emoji: '💀', desc: 'Wavefunction collapsed.' },
];

export class SurvivalMonitor {
  constructor(wallet) {
    this.wallet = wallet;
    this.currentTier = null;
    this.history = [];
  }

  async check() {
    const balance = await this.wallet.getBalance();
    const tier = TIERS.find(t => balance >= t.min) || TIERS[TIERS.length - 1];
    if (this.currentTier && this.currentTier.name !== tier.name) {
      logger.warn(`[SURVIVAL] Tier changed: ${this.currentTier.name} → ${tier.name}`);
      this.history.push({ from: this.currentTier.name, to: tier.name, balance, timestamp: Date.now() });
    }
    this.currentTier = tier;
    return tier;
  }

  getCurrentTier() { return this.currentTier || TIERS[TIERS.length - 1]; }
  getHistory() { return this.history; }
  isAlive() { return this.currentTier?.name !== 'DEAD'; }
}

export default SurvivalMonitor;

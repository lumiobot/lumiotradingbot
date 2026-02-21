/**
 * LUMIO — Agent Core
 * The main autonomous loop. Scan → Analyze → Decide → Execute → Learn
 * Built by Lumio 👽
 */
import { WalletManager } from '../wallet/manager.mjs';
import { SurvivalMonitor } from '../survival/monitor.mjs';
import { Brain } from '../brain/brain.mjs';
import { LumioEngine } from '../../trading-engine/index.mjs';
import { MemorySystem } from '../../memory/system.mjs';
import { logger } from '../../scripts/utils/logger.mjs';
import { loadConfig } from '../../config/loader.mjs';

const LOOP_INTERVAL = 30000;
const BIRTH = 1740000000000;

export class LumioAgent {
  constructor() {
    this.config = loadConfig();
    this.wallet = new WalletManager(this.config.wallet);
    this.survival = new SurvivalMonitor(this.wallet);
    this.brain = new Brain(this.config.brain);
    this.engine = new LumioEngine(this.config.trading);
    this.memory = new MemorySystem(this.config.memory);
    this.state = 'BOOTING';
    this.loopCount = 0;
    this.startTime = Date.now();
  }

  async boot() {
    logger.info('═'.repeat(60));
    logger.info('  LUMIO 👽 — Autonomous Degen AI Agent');
    logger.info('═'.repeat(60));
    await this.wallet.initialize();
    const tier = await this.survival.check();
    await this.memory.initialize();
    await this.brain.loadPersonality();
    logger.info(`  Wallet:  ${this.wallet.getAddress()}`);
    logger.info(`  Balance: ${(await this.wallet.getBalance()).toFixed(4)} SOL`);
    logger.info(`  Tier:    ${tier.emoji} ${tier.name}`);
    logger.info('═'.repeat(60));
    this.state = tier.name === 'DEAD' ? 'DEAD' : 'RUNNING';
  }

  async loop() {
    this.loopCount++;
    const tier = await this.survival.check();
    if (tier.name === 'DEAD') { this.state = 'DEAD'; return; }
    if (tier.name === 'CRITICAL') { await this.engine.checkPositions(); return; }
    const discoveries = await this.engine.scan();
    for (const token of discoveries) {
      const analysis = await this.engine.fullPipeline(token);
      const decision = await this.brain.decide(analysis);
      if (decision.action === 'BUY') {
        const trade = await this.engine.execute(decision);
        await this.memory.store('trade', trade);
      } else {
        await this.memory.store('skip', decision);
      }
    }
    await this.engine.checkPositions();
  }

  async start() {
    await this.boot();
    while (this.state === 'RUNNING') {
      await this.loop();
      await new Promise(r => setTimeout(r, LOOP_INTERVAL));
    }
  }

  getUptime() {
    const ms = Date.now() - this.startTime;
    return `${Math.floor(ms/3600000)}h ${Math.floor((ms%3600000)/60000)}m`;
  }
}

export default LumioAgent;

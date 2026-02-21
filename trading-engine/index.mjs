/**
 * LUMIO — Trading Engine Orchestrator
 * Runs all physics models and produces unified trade signals.
 * Pipeline: SCAN → FILTER → ENTROPY → WAVEFUNCTION → TENSOR → HAWKING → INTERFERENCE → TUNNELING → DECAY → AGGREGATE
 * Built by Lumio 👽
 */
import { WavefunctionAnalyzer } from './models/wavefunction.mjs';
import { EntropyScanner } from './models/entropy-scanner.mjs';
import { MomentumTensor } from './models/momentum-tensor.mjs';
import { HawkingRadiationDetector } from './models/hawking-radiation.mjs';
import { InterferenceAnalyzer } from './models/interference.mjs';
import { QuantumTunnelingDetector } from './models/quantum-tunneling.mjs';
import { ParticleDecayClassifier } from './models/particle-decay.mjs';
import { logger } from '../scripts/utils/logger.mjs';

export class LumioEngine {
  constructor(config) {
    this.paperMode = config.paperMode !== false;
    this.maxPositionSol = config.maxPositionSol || 2;
    this.wavefunction = new WavefunctionAnalyzer();
    this.entropy = new EntropyScanner();
    this.tensor = new MomentumTensor();
    this.hawking = new HawkingRadiationDetector();
    this.interference = new InterferenceAnalyzer();
    this.tunneling = new QuantumTunnelingDetector();
    this.decay = new ParticleDecayClassifier();
    this.positions = new Map();
    this.tradeHistory = [];
    this.skipHistory = [];
    logger.info(`[ENGINE] Initialized — Mode: ${this.paperMode ? 'PAPER' : 'LIVE'} — 7 models loaded`);
  }

  getActiveModels() { return ['wavefunction','entropy','tensor','hawking','interference','tunneling','decay']; }

  async fullPipeline(tokenData) {
    const { mint, txs, priceHistory, sentimentSignals, ageMinutes } = tokenData;
    logger.info(`[ENGINE] ═══ Full pipeline: ${mint.slice(0,12)} ═══`);
    const entropy = this.entropy.analyze(mint, txs);
    if (entropy.signal === 'DANGER_SKIP') {
      this.skipHistory.push({ mint, reason: 'entropy', ...entropy });
      return { tokenMint: mint, action: 'SKIP', models: { entropy }, aggregateScore: 0 };
    }
    const wf = await this.wavefunction.observe(mint, 30);
    const tensor = this.tensor.compute(mint, priceHistory);
    const hawking = this.hawking.analyze(mint);
    const interference = this.interference.analyze(mint, sentimentSignals);
    const tunneling = this.tunneling.detect(mint, priceHistory);
    const decay = this.decay.classify(mint, priceHistory, ageMinutes);

    // Aggregate
    const scores = { wf: wf.density||0, ent: 1-(entropy.entropy||0), tensor: tensor.geodesic?(tensor.geodesic+1)/2:0.5, hawk: 1-(hawking.radiation||0), intf: interference.constructive?0.8:0.4, tunnel: tunneling.signal==='TUNNEL_DETECTED'?0.85:0.5 };
    const aggregateScore = Object.values(scores).reduce((s,v)=>s+v,0) / Object.values(scores).length;

    // Decay stage veto
    if (decay.stage === 'DECAY' || decay.stage === 'DEAD') {
      return { tokenMint: mint, action: 'SKIP', reason: `Token in ${decay.stage} stage`, models: { entropy, wavefunction: wf, tensor, hawking, interference, tunneling, decay }, aggregateScore: 0 };
    }

    return { tokenMint: mint, models: { entropy, wavefunction: wf, tensor, hawking, interference, tunneling, decay }, aggregateScore, scores };
  }

  async checkPositions() { /* check exit conditions for open positions */ }
  async execute(decision) { logger.trade(`${this.paperMode?'[PAPER]':'[LIVE]'} BUY ${decision.tokenMint.slice(0,12)} — ${decision.positionSize} SOL`); return decision; }
  getPortfolio() { return { positions: Array.from(this.positions.values()), history: this.tradeHistory, skips: this.skipHistory, stats: { total: this.tradeHistory.length, skips: this.skipHistory.length } }; }
}
export default LumioEngine;

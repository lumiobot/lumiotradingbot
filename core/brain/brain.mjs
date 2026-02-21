/**
 * LUMIO — Brain (Decision Engine)
 * The alien's consciousness. Takes model outputs and makes final calls.
 * Personality-aware decision making with physics-inspired reasoning.
 * Built by Lumio 👽
 */

import { logger } from '../../scripts/utils/logger.mjs';

const CONFIDENCE_BUY = 0.70;
const CONFIDENCE_STRONG_BUY = 0.85;
const MAX_CONCURRENT_POSITIONS = 5;
const MAX_POSITION_SOL = 2.0;

export class Brain {
  constructor(config = {}) {
    this.personality = null;
    this.riskTolerance = config.riskTolerance || 0.6;
    this.maxPositions = config.maxPositions || MAX_CONCURRENT_POSITIONS;
    this.maxPositionSize = config.maxPositionSize || MAX_POSITION_SOL;
    this.decisionHistory = [];
  }

  async loadPersonality() {
    this.personality = {
      name: 'Lumio',
      archetype: 'alien_physicist_degen',
      traits: ['analytical', 'patient', 'disciplined', 'curious'],
      biases: {
        prefersSkip: true,           // Default is to NOT trade
        requiresMultiModel: true,    // Needs 2+ models agreeing
        respectsEntropy: true,       // Always respects entropy flags
        patienceLevel: 0.8,          // High patience for wavefunction
      },
    };
    logger.info('[BRAIN] Personality loaded: alien_physicist_degen');
  }

  async decide(analysis) {
    const { models, tokenMint, aggregateScore } = analysis;

    // Hard stops — entropy and hawking flags override everything
    if (models.entropy?.signal === 'DANGER_SKIP') {
      return this.makeDecision('SKIP', tokenMint, 'Entropy scanner flagged manipulation', 1.0, analysis);
    }
    if (models.hawking?.signal === 'CRITICAL_RADIATION') {
      return this.makeDecision('SKIP', tokenMint, 'Hawking radiation — liquidity draining', 1.0, analysis);
    }

    // Count agreeing models
    const bullishModels = [];
    if (models.wavefunction?.signal === 'COLLAPSE_BUY') bullishModels.push('wavefunction');
    if (models.tensor?.signal === 'POSITIVE_CURVATURE') bullishModels.push('tensor');
    if (models.interference?.signal === 'CONSTRUCTIVE') bullishModels.push('interference');
    if (models.tunneling?.signal === 'TUNNEL_DETECTED') bullishModels.push('tunneling');

    // Require multi-model agreement
    if (this.personality.biases.requiresMultiModel && bullishModels.length < 2) {
      return this.makeDecision('OBSERVE', tokenMint, `Only ${bullishModels.length} model(s) bullish`, aggregateScore, analysis);
    }

    // Position sizing based on confidence
    let positionSize = this.maxPositionSize;
    if (aggregateScore >= CONFIDENCE_STRONG_BUY) {
      positionSize = this.maxPositionSize;
    } else if (aggregateScore >= CONFIDENCE_BUY) {
      positionSize = this.maxPositionSize * 0.5;
    } else {
      return this.makeDecision('OBSERVE', tokenMint, `Confidence ${aggregateScore.toFixed(2)} below threshold`, aggregateScore, analysis);
    }

    return this.makeDecision('BUY', tokenMint, `${bullishModels.length} models agree: ${bullishModels.join(', ')}`, aggregateScore, analysis, positionSize);
  }

  makeDecision(action, tokenMint, reason, confidence, analysis, positionSize = 0) {
    const decision = {
      action,
      tokenMint,
      reason,
      confidence: parseFloat(confidence.toFixed(4)),
      positionSize,
      models: analysis.models,
      timestamp: Date.now(),
    };
    this.decisionHistory.push(decision);
    logger.info(`[BRAIN] ${action} ${tokenMint} — ${reason}`);
    return decision;
  }
}

export default Brain;

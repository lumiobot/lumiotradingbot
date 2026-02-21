/**
 * LUMIO — Signal Aggregator
 * Combines outputs from all 7 physics models into a single confidence score.
 * Uses weighted averaging with dynamic weight adjustment based on recent accuracy.
 * Built by Lumio 👽
 */
export class SignalAggregator {
  constructor() {
    this.weights = {
      wavefunction: 0.20, entropy: 0.20, tensor: 0.15,
      hawking: 0.15, interference: 0.10, tunneling: 0.10, decay: 0.10,
    };
    this.accuracyHistory = new Map();
  }

  aggregate(modelOutputs) {
    let totalWeight = 0, weightedSum = 0;
    for (const [model, output] of Object.entries(modelOutputs)) {
      const weight = this.weights[model] || 0.1;
      const score = this.normalizeScore(model, output);
      weightedSum += score * weight;
      totalWeight += weight;
    }
    return totalWeight > 0 ? weightedSum / totalWeight : 0;
  }

  normalizeScore(model, output) {
    switch(model) {
      case 'wavefunction': return output.density || 0;
      case 'entropy': return 1 - (output.entropy || 0);
      case 'tensor': return output.geodesic ? (output.geodesic + 1) / 2 : 0.5;
      case 'hawking': return 1 - (output.radiation || 0);
      case 'interference': return output.constructive ? 0.85 : output.destructive ? 0.15 : 0.5;
      case 'tunneling': return output.signal === 'TUNNEL_DETECTED' ? 0.85 : 0.5;
      case 'decay': return output.stage === 'GROWTH' ? 0.8 : output.stage === 'BIRTH' ? 0.6 : 0.2;
      default: return 0.5;
    }
  }

  updateAccuracy(model, wasCorrect) {
    if (!this.accuracyHistory.has(model)) this.accuracyHistory.set(model, []);
    this.accuracyHistory.get(model).push(wasCorrect);
    // Adjust weights based on rolling accuracy
    const history = this.accuracyHistory.get(model).slice(-50);
    const accuracy = history.filter(Boolean).length / history.length;
    this.weights[model] = Math.max(0.05, Math.min(0.35, accuracy * 0.3));
  }
}
export default SignalAggregator;

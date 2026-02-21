/**
 * LUMIO — Post-Trade Analyzer
 * After every trade closes, analyze what happened.
 * Compare model predictions to actual outcomes.
 * Feed lessons back into memory for future improvement.
 * Built by Lumio 👽
 */
export class PostTradeAnalyzer {
  constructor(memory) { this.memory = memory; this.analyses = []; }

  analyze(trade) {
    const pnl = (trade.exitPrice - trade.entryPrice) / trade.entryPrice;
    const isWin = pnl > 0;
    const multiple = trade.exitPrice / trade.entryPrice;
    const holdTime = trade.exitTime - trade.entryTime;

    // Which models were right?
    const modelAccuracy = {};
    if (trade.models) {
      for (const [name, output] of Object.entries(trade.models)) {
        const predicted = this.getModelPrediction(name, output);
        modelAccuracy[name] = { predicted, actual: isWin ? 'UP' : 'DOWN', correct: predicted === (isWin ? 'UP' : 'DOWN') };
      }
    }

    const lesson = {
      tradeId: trade.id, tokenMint: trade.tokenMint,
      pnl: +pnl.toFixed(4), multiple: +multiple.toFixed(4),
      holdTimeMinutes: Math.floor(holdTime / 60000),
      isWin, modelAccuracy,
      lesson: this.generateLesson(trade, pnl, modelAccuracy),
      timestamp: Date.now(),
    };

    this.analyses.push(lesson);
    return lesson;
  }

  getModelPrediction(name, output) {
    switch(name) {
      case 'wavefunction': return output.signal === 'COLLAPSE_BUY' ? 'UP' : 'DOWN';
      case 'tensor': return output.signal === 'POSITIVE_CURVATURE' ? 'UP' : 'DOWN';
      case 'entropy': return output.signal === 'CLEAN' ? 'UP' : 'DOWN';
      default: return 'NEUTRAL';
    }
  }

  generateLesson(trade, pnl, accuracy) {
    const correctModels = Object.entries(accuracy).filter(([,v]) => v.correct).map(([k]) => k);
    const wrongModels = Object.entries(accuracy).filter(([,v]) => !v.correct).map(([k]) => k);
    if (pnl > 1) return `Strong win. ${correctModels.join(', ')} were correct. Trust these signals more.`;
    if (pnl > 0) return `Small win. Consider holding longer when ${correctModels.join(', ')} agree.`;
    if (pnl > -0.3) return `Small loss. ${wrongModels.join(', ')} gave false signals. Adjust thresholds.`;
    return `Significant loss. ${wrongModels.join(', ')} failed. Review model parameters.`;
  }

  getStats() {
    const total = this.analyses.length;
    const wins = this.analyses.filter(a => a.isWin).length;
    return { total, wins, losses: total-wins, winRate: total ? +(wins/total).toFixed(4) : 0, avgMultiple: total ? +(this.analyses.reduce((s,a)=>s+a.multiple,0)/total).toFixed(4) : 0 };
  }
}
export default PostTradeAnalyzer;

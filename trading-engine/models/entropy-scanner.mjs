/**
 * LUMIO — Entropy Scanner
 * Thermodynamics → manipulation detection.
 * Shannon entropy of transaction patterns reveals what price alone cannot.
 * High entropy = disorder = manipulation. Low entropy = organic.
 * Built by Lumio 👽
 */
import { logger } from '../../scripts/utils/logger.mjs';

const DANGER = 0.87;
const WARNING = 0.72;

export class EntropyScanner {
  constructor() { this.cache = new Map(); }

  shannonEntropy(values) {
    const total = values.reduce((s,v) => s + v, 0);
    if (total === 0) return 0;
    const probs = values.map(v => v / total).filter(p => p > 0);
    return -probs.reduce((s,p) => s + p * Math.log2(p), 0);
  }

  analyze(tokenMint, txs = []) {
    if (txs.length < 10) return { tokenMint, entropy: 0, signal: 'INSUFFICIENT_DATA', flags: [] };
    const sizes = txs.map(t => t.amount);
    const sizeBins = this.bin(sizes, 10);
    const sizeEnt = this.shannonEntropy(sizeBins) / Math.log2(10);
    const intervals = [];
    for (let i=1;i<txs.length;i++) intervals.push(txs[i].timestamp - txs[i-1].timestamp);
    const intBins = this.bin(intervals, 8);
    const intEnt = this.shannonEntropy(intBins) / Math.log2(8);
    const buys = txs.filter(t=>t.side==='buy').length;
    const sells = txs.filter(t=>t.side==='sell').length;
    const ratioEnt = this.shannonEntropy([buys, sells]);
    const wallets = new Map();
    txs.forEach(t => wallets.set(t.wallet, (wallets.get(t.wallet)||0)+1));
    const walletEnt = this.shannonEntropy(Array.from(wallets.values())) / Math.log2(wallets.size||1);
    const composite = sizeEnt*0.30 + intEnt*0.25 + ratioEnt*0.20 + walletEnt*0.25;
    const flags = [];
    if (intEnt > 0.9) flags.push('UNIFORM_TIMING');
    if (sizeEnt > 0.9) flags.push('UNIFORM_SIZES');
    if (wallets.size < txs.length*0.3) flags.push('WALLET_CONCENTRATION');
    if (buys/(buys+sells) > 0.92) flags.push('ONE_SIDED_FLOW');
    if (wallets.size <= 3 && txs.length > 20) flags.push('WASH_TRADING');
    const signal = composite >= DANGER ? 'DANGER_SKIP' : composite >= WARNING ? 'WARNING' : 'CLEAN';
    if (signal === 'DANGER_SKIP') logger.warn(`[ENTROPY] 🚨 ${tokenMint.slice(0,12)} — ${composite.toFixed(4)} — SKIP`);
    return { tokenMint, entropy: parseFloat(composite.toFixed(4)), signal, flags, timestamp: Date.now() };
  }

  bin(values, n) {
    if (!values.length) return new Array(n).fill(0);
    const min=Math.min(...values), max=Math.max(...values), w=(max-min||1)/n;
    const bins = new Array(n).fill(0);
    values.forEach(v => { bins[Math.min(Math.floor((v-min)/w), n-1)]++; });
    return bins;
  }
}
export default EntropyScanner;

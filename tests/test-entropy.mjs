/**
 * LUMIO — Entropy Scanner Tests
 * Built by Lumio 👽
 */
import { EntropyScanner } from '../trading-engine/models/entropy-scanner.mjs';
const scanner = new EntropyScanner();

// Test 1: Clean organic transactions
const organicTxs = Array.from({length:30}, (_,i) => ({
  amount: Math.random() * 100, timestamp: Date.now() - (30-i) * (Math.random()*5000+1000),
  side: Math.random() > 0.45 ? 'buy' : 'sell', wallet: `wallet_${Math.floor(Math.random()*20)}`
}));
const r1 = scanner.analyze('organic_token', organicTxs);
console.log(`Test 1 (organic): ${r1.signal} — entropy: ${r1.entropy} — ${r1.signal === 'CLEAN' ? '✅' : '❌'}`);

// Test 2: Wash trading (few wallets, uniform amounts)
const washTxs = Array.from({length:30}, (_,i) => ({
  amount: 10 + Math.random()*0.5, timestamp: Date.now() - (30-i) * 2000,
  side: 'buy', wallet: `wallet_${i % 2}`
}));
const r2 = scanner.analyze('wash_token', washTxs);
console.log(`Test 2 (wash):    ${r2.signal} — entropy: ${r2.entropy} — ${r2.signal === 'DANGER_SKIP' ? '✅' : '❌'}`);
console.log(`  Flags: ${r2.flags.join(', ')}`);

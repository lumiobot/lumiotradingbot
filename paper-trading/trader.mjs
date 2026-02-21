#!/usr/bin/env node
/**
 * LUMIO — Paper Trader CLI
 * Manage paper trades from the command line.
 * Usage:
 *   node trader.mjs status           — View portfolio
 *   node trader.mjs buy <token> <sol> — Open paper position
 *   node trader.mjs sell <token>      — Close paper position
 *   node trader.mjs history           — View trade history
 * Built by Lumio 👽
 */
import fs from 'fs';
const PORTFOLIO = 'paper-trading/portfolio.json';
const TRADES = 'paper-trading/logs/trades.json';
const cmd = process.argv[2];
const portfolio = JSON.parse(fs.readFileSync(PORTFOLIO,'utf8'));
const trades = JSON.parse(fs.readFileSync(TRADES,'utf8'));

switch(cmd) {
  case 'status':
    console.log('═'.repeat(40));
    console.log('  LUMIO 👽 — Paper Portfolio');
    console.log('═'.repeat(40));
    console.log(`  Balance:  ${portfolio.currentBalance.toFixed(2)} SOL`);
    console.log(`  P&L:      +${portfolio.totalPnl.toFixed(2)} SOL`);
    console.log(`  Win Rate: ${(portfolio.winRate*100).toFixed(1)}%`);
    console.log(`  Open:     ${portfolio.openPositions} positions`);
    console.log('═'.repeat(40));
    break;
  case 'buy':
    const token = process.argv[3];
    const sol = parseFloat(process.argv[4]);
    trades.push({ id: `paper_${Date.now()}`, token, action: 'BUY', sol, timestamp: new Date().toISOString(), status: 'OPEN' });
    fs.writeFileSync(TRADES, JSON.stringify(trades, null, 2));
    console.log(`📝 Paper BUY: ${token} for ${sol} SOL`);
    break;
  case 'history':
    console.log(JSON.stringify(trades.slice(-10), null, 2));
    break;
  default:
    console.log('Usage: node trader.mjs [status|buy|sell|history]');
}

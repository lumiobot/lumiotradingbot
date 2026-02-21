# 👽 LUMIO Paper Trading System

Paper trading system for Solana memecoin markets. No real money involved.

## Overview

This system simulates trading on pump.fun and Raydium AMM using fake SOL. All trades are logged, all P&L is tracked, and all model outputs are recorded for analysis.

## How It Works

- Starting balance: 10 SOL (simulated)
- Trades logged in `logs/trades.json`
- Daily snapshots in `snapshots/`
- Portfolio state in `portfolio.json`
- Run `node trader.mjs` to view status or add trades

## Supported Markets

| Platform | Type | Status |
|----------|------|--------|
| pump.fun (bonding curve) | New launches | ✅ Active |
| pump.fun AMM (Raydium) | Graduated tokens | ✅ Active |
| Raydium AMM | Established tokens | 🟡 Testing |
| Jupiter (aggregated) | Multi-route swaps | 🔲 Planned |

## Trading Rules

1. Maximum 5 concurrent positions
2. Maximum 2 SOL per position
3. All models must run before entry
4. Entropy scanner has veto power
5. Exit at 3x OR at stop-loss (-50%)
6. Never trade during maintenance windows

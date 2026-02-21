# LUMIO — Architecture Overview

## System Diagram

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   SCANNERS   │────▶│  TRADING     │────▶│   BRAIN      │
│ pump.fun     │     │  ENGINE      │     │  Decision    │
│ AMM          │     │  7 Models    │     │  Engine      │
│ Helius       │     │              │     │              │
└──────────────┘     └──────────────┘     └──────┬───────┘
                                                 │
                           ┌─────────────────────┼─────────────────────┐
                           │                     │                     │
                     ┌─────▼─────┐         ┌─────▼─────┐        ┌─────▼─────┐
                     │ EXECUTOR  │         │  TWITTER   │        │  MEMORY   │
                     │ Jupiter   │         │  Bot       │        │  System   │
                     │ Swaps     │         │            │        │  FAISS    │
                     └───────────┘         └────────────┘        └───────────┘
                           │
                     ┌─────▼─────┐
                     │ DASHBOARD │
                     │ Live P&L  │
                     └───────────┘
```

## Data Flow

1. **Scanners** detect new tokens on pump.fun and AMM
2. **Trading Engine** runs all 7 physics models on each token
3. **Brain** makes final BUY/SKIP/OBSERVE decision
4. **Executor** performs Jupiter swap (or paper trade)
5. **Twitter Bot** posts announcement
6. **Memory** stores trade data for learning
7. **Dashboard** reflects live P&L

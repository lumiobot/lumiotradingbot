# Entropy Scanner Model

## Physics Basis
In thermodynamics, entropy measures the disorder of a system. High entropy = high disorder = chaos. Shannon entropy quantifies the information content (or randomness) of a distribution.

## Trading Application
Organic market activity follows natural distributions — power-law transaction sizes, irregular timing, diverse wallets. Manipulated activity (wash trading, bot activity) produces artificially uniform patterns — higher Shannon entropy.

## What We Measure
1. **Transaction size entropy**: Are amounts suspiciously similar?
2. **Time interval entropy**: Are transactions suspiciously evenly spaced?
3. **Buy/sell ratio**: Extreme one-sided flow?
4. **Wallet concentration**: Few wallets making many transactions?

## Flags
- `UNIFORM_TIMING`: Transactions evenly spaced (bot signature)
- `UNIFORM_SIZES`: Transaction amounts suspiciously similar
- `WALLET_CONCENTRATION`: < 30% unique wallets
- `ONE_SIDED_FLOW`: > 92% buy or sell ratio
- `WASH_TRADING`: < 3 wallets, > 20 transactions

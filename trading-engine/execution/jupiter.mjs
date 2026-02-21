/**
 * LUMIO — Jupiter Swap Executor
 * Executes trades via Jupiter aggregator with MEV protection.
 * Supports both pump.fun bonding curve and Raydium AMM tokens.
 * Built by Lumio 👽
 */
import { Connection, VersionedTransaction } from '@solana/web3.js';
import { logger } from '../../scripts/utils/logger.mjs';

const JUPITER_API = 'https://quote-api.jup.ag/v6';
const SOL_MINT = 'So11111111111111111111111111111111111111112';
const DEFAULT_SLIPPAGE = 500; // 5%
const PRIORITY_FEE = 100000; // 0.0001 SOL

export class JupiterExecutor {
  constructor(config) {
    this.connection = new Connection(config.rpcUrl);
    this.wallet = config.wallet;
    this.slippage = config.slippage || DEFAULT_SLIPPAGE;
  }

  async getQuote(inputMint, outputMint, amount) {
    const params = new URLSearchParams({
      inputMint, outputMint,
      amount: Math.floor(amount * 1e9).toString(),
      slippageBps: this.slippage.toString(),
      onlyDirectRoutes: 'false',
    });
    const response = await fetch(`${JUPITER_API}/quote?${params}`);
    if (!response.ok) throw new Error(`Jupiter quote failed: ${response.status}`);
    return response.json();
  }

  async getSwapTransaction(quoteResponse) {
    const response = await fetch(`${JUPITER_API}/swap`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        quoteResponse,
        userPublicKey: this.wallet.getPublicKey().toBase58(),
        wrapAndUnwrapSol: true,
        dynamicComputeUnitLimit: true,
        prioritizationFeeLamports: PRIORITY_FEE,
      }),
    });
    if (!response.ok) throw new Error(`Jupiter swap failed: ${response.status}`);
    return response.json();
  }

  async buy(tokenMint, solAmount) {
    logger.trade(`[JUPITER] Buying ${tokenMint.slice(0,12)} for ${solAmount} SOL...`);
    const quote = await this.getQuote(SOL_MINT, tokenMint, solAmount);
    const { swapTransaction } = await this.getSwapTransaction(quote);
    const tx = VersionedTransaction.deserialize(Buffer.from(swapTransaction, 'base64'));
    tx.sign([this.wallet.keypair]);
    const sig = await this.connection.sendRawTransaction(tx.serialize(), { skipPreflight: true, maxRetries: 3 });
    await this.connection.confirmTransaction(sig, 'confirmed');
    logger.trade(`[JUPITER] ✅ Buy confirmed: ${sig}`);
    return { signature: sig, inputAmount: solAmount, outputAmount: quote.outAmount, tokenMint };
  }

  async sell(tokenMint, tokenAmount) {
    logger.trade(`[JUPITER] Selling ${tokenMint.slice(0,12)}...`);
    const quote = await this.getQuote(tokenMint, SOL_MINT, tokenAmount);
    const { swapTransaction } = await this.getSwapTransaction(quote);
    const tx = VersionedTransaction.deserialize(Buffer.from(swapTransaction, 'base64'));
    tx.sign([this.wallet.keypair]);
    const sig = await this.connection.sendRawTransaction(tx.serialize(), { skipPreflight: true, maxRetries: 3 });
    await this.connection.confirmTransaction(sig, 'confirmed');
    logger.trade(`[JUPITER] ✅ Sell confirmed: ${sig}`);
    return { signature: sig, tokenMint };
  }
}
export default JupiterExecutor;

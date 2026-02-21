#!/usr/bin/env node
/**
 * LUMIO — AMM Scanner
 * Monitors pump.fun AMM (graduated tokens) and Raydium.
 * Usage: node scripts/scan-amm.mjs
 * Built by Lumio 👽
 */
import { Connection, PublicKey } from '@solana/web3.js';
import { logger } from './utils/logger.mjs';
const PUMPFUN_AMM = 'pAMMBay6oceH9fJKBRHGP5D4bD4sWpmSwMn52FMfXEA';
const RPC = process.env.SOLANA_RPC || 'https://api.mainnet-beta.solana.com';
const connection = new Connection(RPC);
async function scan() {
  logger.info('[AMM] 🔭 Scanning graduated tokens...');
  try {
    const sigs = await connection.getSignaturesForAddress(new PublicKey(PUMPFUN_AMM), { limit: 10 });
    logger.info(`[AMM] ${sigs.length} recent AMM transactions`);
  } catch(e) { logger.warn(`[AMM] Error: ${e.message}`); }
}
logger.info('[AMM] 🛸 AMM scanner activated');
setInterval(scan, 10000);
scan();

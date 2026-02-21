#!/usr/bin/env node
/**
 * LUMIO — Pump.fun Scanner
 * Monitors pump.fun for new token launches.
 * Usage: node scripts/scan-pumpfun.mjs
 * Built by Lumio 👽
 */
import { Connection, PublicKey } from '@solana/web3.js';
import { logger } from './utils/logger.mjs';
const PUMPFUN = '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P';
const RPC = process.env.SOLANA_RPC || 'https://api.mainnet-beta.solana.com';
const connection = new Connection(RPC);
const seen = new Set();
async function scan() {
  logger.info('[SCANNER] 🔭 Scanning pump.fun...');
  try {
    const sigs = await connection.getSignaturesForAddress(new PublicKey(PUMPFUN), { limit: 20 });
    let newCount = 0;
    for (const sig of sigs) {
      if (seen.has(sig.signature)) continue;
      seen.add(sig.signature);
      newCount++;
    }
    if (newCount > 0) logger.info(`[SCANNER] ${newCount} new transactions detected`);
  } catch(e) { logger.warn(`[SCANNER] Error: ${e.message}`); }
}
logger.info('[SCANNER] 🛸 Pump.fun scanner activated');
setInterval(scan, 5000);
scan();

#!/usr/bin/env node
/**
 * LUMIO — Balance Checker
 * Usage: node scripts/check-balance.mjs
 * Built by Lumio 👽
 */
import { Connection, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';
const WALLET = process.env.LUMIO_WALLET || 'G5p9DMCtPa62TKQMTt9zShSuokf9twm4UzC67KgMhry2';
const RPC = process.env.SOLANA_RPC || 'https://api.mainnet-beta.solana.com';
const TIERS = [{name:'NORMAL',min:5,e:'🟢'},{name:'LOW_COMPUTE',min:1,e:'🟡'},{name:'CRITICAL',min:0.1,e:'🔴'},{name:'DEAD',min:0,e:'💀'}];
const connection = new Connection(RPC);
try {
  const bal = await connection.getBalance(new PublicKey(WALLET)) / LAMPORTS_PER_SOL;
  const tier = TIERS.find(t => bal >= t.min);
  console.log('═'.repeat(50));
  console.log('  LUMIO 👽 — Balance Check');
  console.log('═'.repeat(50));
  console.log(`  Wallet:  ${WALLET}`);
  console.log(`  Balance: ${bal.toFixed(4)} SOL`);
  console.log(`  Tier:    ${tier.e} ${tier.name}`);
  console.log('═'.repeat(50));
} catch(e) { console.error(`Error: ${e.message}`); }

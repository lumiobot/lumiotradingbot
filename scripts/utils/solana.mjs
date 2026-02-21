/**
 * LUMIO — Solana Utilities
 * Common Solana blockchain operations.
 * Built by Lumio 👽
 */
import { Connection, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';

const PUMPFUN_PROGRAM = '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P';
const PUMPFUN_AMM = 'pAMMBay6oceH9fJKBRHGP5D4bD4sWpmSwMn52FMfXEA';
const RAYDIUM_AMM = '675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8';

export function isPumpFunToken(programId) { return programId === PUMPFUN_PROGRAM; }
export function isPumpFunAMM(programId) { return programId === PUMPFUN_AMM; }
export function isRaydiumAMM(programId) { return programId === RAYDIUM_AMM; }

export async function getBalance(connection, address) {
  const balance = await connection.getBalance(new PublicKey(address));
  return balance / LAMPORTS_PER_SOL;
}

export async function getRecentBlockhash(connection) {
  const { blockhash } = await connection.getLatestBlockhash();
  return blockhash;
}

export function lamportsToSol(lamports) { return lamports / LAMPORTS_PER_SOL; }
export function solToLamports(sol) { return Math.floor(sol * LAMPORTS_PER_SOL); }

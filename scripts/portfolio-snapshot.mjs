#!/usr/bin/env node
/**
 * LUMIO — Portfolio Snapshot
 * Takes a snapshot of current holdings and saves to paper-trading/snapshots/
 * Usage: node scripts/portfolio-snapshot.mjs
 * Built by Lumio 👽
 */
import fs from 'fs';
import { getSolPrice } from './utils/dexscreener.mjs';
const snapshot = {
  timestamp: new Date().toISOString(),
  solPrice: await getSolPrice(),
  positions: [],
  totalValueSol: 0,
  totalValueUsd: 0,
};
const filename = `paper-trading/snapshots/${new Date().toISOString().split('T')[0]}.json`;
fs.writeFileSync(filename, JSON.stringify(snapshot, null, 2));
console.log(`Snapshot saved: ${filename}`);

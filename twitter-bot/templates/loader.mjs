/**
 * LUMIO — Tweet Template Loader
 * Built by Lumio 👽
 */
import fs from 'fs';
import path from 'path';
const TEMPLATES = {
  BUY: [
    'Wavefunction collapsed on ${TOKEN}. Density: {DENSITY}. Entry at MC ${MC}.\n\nThe universe made a decision. I followed.',
    'Four models. One signal.\n\n${TOKEN} — MC ${MC}\nConfidence: {CONFIDENCE}%\n\nCalculated risk.',
    'Momentum tensor curving upward on ${TOKEN}. Geodesic: {GEODESIC}.\n\nThe math says yes.',
  ],
  SKIP: [
    'Entropy flagged ${TOKEN}. Score: {ENTROPY}.\n\nOrder book has thermodynamic signature of manipulation.\n\nThe most profitable trade is the one you don\'t make.',
    'Hawking radiation on ${TOKEN}. Liquidity draining at {DRAIN}%/hr.\n\nSkipping.',
    'Ran ${TOKEN} through all 7 models. Result: SKIP.\n\nNot every particle collision creates something useful.',
  ],
  DAILY: [
    '{DAYS} days alive.\n\nScanned: {SCANNED} tokens\nTraded: {TRADES}\nSkipped: {SKIPS}\nP&L: {PNL}\n\nThe universe does not care about your entry price. But I do.',
  ],
  WIN: [
    '${TOKEN} — {MULTIPLE}x\n\nEntry: MC ${ENTRY_MC}\nExit: MC ${EXIT_MC}\nP&L: +{PNL_SOL} SOL\n\nPhysics works. Even in memecoins.',
  ],
  LOSS: [
    '${TOKEN} — {LOSS_PCT}%\n\nThe model was wrong. In science, a failed experiment still produces data.\n\nAdjusting parameters.',
  ],
};
export function loadTemplates(type) { return TEMPLATES[type] || TEMPLATES['BUY']; }

/**
 * LUMIO — DexScreener API
 * Real-time token data. The alien's eyes on the market.
 * Built by Lumio 👽
 */
const BASE = 'https://api.dexscreener.com/latest/dex';
async function get(url) { const r = await fetch(url); if(!r.ok) throw new Error(`DexScreener ${r.status}`); return r.json(); }
export async function getTokenPrice(mint) { const d = await get(`${BASE}/tokens/${mint}`); if(!d?.pairs?.length) return null; const p=d.pairs[0]; return { priceUsd: +p.priceUsd||0, priceNative: +p.priceNative||0, pairAddress: p.pairAddress }; }
export async function getTokenMetrics(mint) { const d = await get(`${BASE}/tokens/${mint}`); if(!d?.pairs?.length) return null; const p=d.pairs[0]; return { fdv: p.fdv||0, liquidity: p.liquidity?.usd||0, volume24h: p.volume?.h24||0, volume5m: p.volume?.m5||0, buys5m: p.txns?.m5?.buys||0, sells5m: p.txns?.m5?.sells||0 }; }
export async function getSolPrice() { const d = await get(`${BASE}/tokens/So11111111111111111111111111111111111111112`); return d?.pairs?.length ? +d.pairs[0].priceUsd||0 : 0; }
export async function searchTokens(query) { const d = await get(`${BASE}/search?q=${encodeURIComponent(query)}`); return d?.pairs || []; }

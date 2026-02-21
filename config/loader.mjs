import { config as dotenv } from 'dotenv';
export function loadConfig() {
  dotenv();
  return {
    wallet: { rpcUrl: process.env.SOLANA_RPC || 'https://api.mainnet-beta.solana.com', walletPath: process.env.WALLET_PATH || '~/.lumio/wallet.json' },
    trading: { paperMode: process.env.PAPER_MODE !== 'false', maxPositionSol: parseFloat(process.env.MAX_POSITION || '2'), maxConcurrent: parseInt(process.env.MAX_CONCURRENT || '5') },
    twitter: { apiKey: process.env.TWITTER_API_KEY, bearerToken: process.env.TWITTER_BEARER_TOKEN },
    brain: { riskTolerance: parseFloat(process.env.RISK_TOLERANCE || '0.6') },
    memory: { maxMemories: parseInt(process.env.MAX_MEMORIES || '50000') },
  };
}
export default loadConfig;

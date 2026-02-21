/**
 * LUMIO — Wallet Manager
 * Solana wallet operations: balance, transfers, token accounts.
 * Built by Lumio 👽
 */
import { Connection, PublicKey, Keypair, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID } from '@solana/spl-token';
import fs from 'fs';

export class WalletManager {
  constructor(config) {
    this.rpcUrl = config.rpcUrl || 'https://api.mainnet-beta.solana.com';
    this.walletPath = config.walletPath || '~/.lumio/wallet.json';
    this.connection = new Connection(this.rpcUrl);
    this.keypair = null;
  }

  async initialize() {
    if (fs.existsSync(this.walletPath)) {
      const data = JSON.parse(fs.readFileSync(this.walletPath, 'utf8'));
      this.keypair = Keypair.fromSecretKey(Uint8Array.from(data));
    } else {
      this.keypair = Keypair.generate();
      const dir = this.walletPath.replace(/\/[^/]+$/, '');
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(this.walletPath, JSON.stringify(Array.from(this.keypair.secretKey)));
    }
  }

  getAddress() { return this.keypair?.publicKey.toBase58() || 'NOT_INITIALIZED'; }
  getPublicKey() { return this.keypair?.publicKey; }

  async getBalance() {
    const balance = await this.connection.getBalance(this.keypair.publicKey);
    return balance / LAMPORTS_PER_SOL;
  }

  async getTokenAccounts() {
    const response = await this.connection.getParsedTokenAccountsByOwner(
      this.keypair.publicKey,
      { programId: TOKEN_PROGRAM_ID }
    );
    return response.value.map(acct => {
      const info = acct.account.data.parsed.info;
      return {
        mint: info.mint,
        balance: parseFloat(info.tokenAmount.uiAmountString || 0),
        decimals: info.tokenAmount.decimals,
      };
    }).filter(t => t.balance > 0);
  }

  async getRecentTransactions(limit = 20) {
    const sigs = await this.connection.getSignaturesForAddress(this.keypair.publicKey, { limit });
    return sigs.map(s => ({
      signature: s.signature,
      slot: s.slot,
      blockTime: s.blockTime,
      err: s.err,
    }));
  }
}

export default WalletManager;

/**
 * LUMIO — Helius API Integration
 * Transaction parsing & webhook monitoring for real-time trade detection.
 * Built by Lumio 👽
 */
const HELIUS_BASE = 'https://api.helius.xyz/v0';

export class HeliusClient {
  constructor(apiKey) { this.apiKey = apiKey; }

  async getTransactions(address, limit = 20) {
    const url = `${HELIUS_BASE}/addresses/${address}/transactions?api-key=${this.apiKey}&limit=${limit}`;
    const r = await fetch(url); return r.json();
  }

  async parseTransaction(signature) {
    const url = `${HELIUS_BASE}/transactions/?api-key=${this.apiKey}`;
    const r = await fetch(url, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ transactions: [signature] }) });
    return r.json();
  }

  async getTokenHolders(mint) {
    const url = `${HELIUS_BASE}/token-metadata?api-key=${this.apiKey}`;
    const r = await fetch(url, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ mintAccounts: [mint] }) });
    return r.json();
  }

  async setupWebhook(address, webhookUrl) {
    const url = `${HELIUS_BASE}/webhooks?api-key=${this.apiKey}`;
    return fetch(url, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ webhookURL: webhookUrl, transactionTypes: ['SWAP','TRANSFER'], accountAddresses: [address], webhookType: 'enhanced' }) }).then(r=>r.json());
  }
}
export default HeliusClient;

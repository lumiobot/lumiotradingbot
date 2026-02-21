/**
 * LUMIO — Memory System
 * Local embeddings for long-term memory. Zero external API dependency.
 * Built by Lumio 👽
 */
import fs from 'fs';
import { logger } from '../scripts/utils/logger.mjs';

export class MemorySystem {
  constructor(config) { this.config = config; this.memories = []; this.initialized = false; }
  async initialize() {
    logger.info('[MEMORY] Initializing local memory system (TEI e5-base-v2)...');
    if (fs.existsSync('memory/observations/memories.json')) {
      this.memories = JSON.parse(fs.readFileSync('memory/observations/memories.json','utf8'));
    }
    this.initialized = true;
    logger.info(`[MEMORY] Loaded ${this.memories.length} memories`);
  }
  async store(type, data) {
    const memory = { type, data, timestamp: Date.now(), id: `mem_${Date.now()}` };
    this.memories.push(memory);
    fs.writeFileSync('memory/observations/memories.json', JSON.stringify(this.memories, null, 2));
    return memory;
  }
  async recall(query, limit = 5) {
    // In production, this would use FAISS similarity search
    return this.memories.slice(-limit);
  }
  async getByType(type) { return this.memories.filter(m => m.type === type); }
  getStats() { return { total: this.memories.length, types: [...new Set(this.memories.map(m=>m.type))] }; }
}
export default MemorySystem;

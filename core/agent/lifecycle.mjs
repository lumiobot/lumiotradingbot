/**
 * LUMIO — Agent Lifecycle Manager
 * Handles agent state transitions: BOOT → RUN → SLEEP → WAKE → SHUTDOWN
 * Built by Lumio 👽
 */

export const STATES = {
  BOOTING: 'BOOTING',
  RUNNING: 'RUNNING',
  SLEEPING: 'SLEEPING',
  LOW_POWER: 'LOW_POWER',
  CRITICAL: 'CRITICAL',
  DEAD: 'DEAD',
  SHUTDOWN: 'SHUTDOWN',
};

export class LifecycleManager {
  constructor(agent) {
    this.agent = agent;
    this.state = STATES.BOOTING;
    this.history = [];
    this.listeners = new Map();
  }

  transition(newState) {
    const oldState = this.state;
    if (oldState === newState) return;
    this.history.push({ from: oldState, to: newState, timestamp: Date.now() });
    this.state = newState;
    const handlers = this.listeners.get(newState) || [];
    handlers.forEach(fn => fn(oldState, newState));
    return { from: oldState, to: newState };
  }

  on(state, handler) {
    if (!this.listeners.has(state)) this.listeners.set(state, []);
    this.listeners.get(state).push(handler);
  }

  getHistory() { return this.history; }
  getCurrentState() { return this.state; }
  isAlive() { return this.state !== STATES.DEAD && this.state !== STATES.SHUTDOWN; }
}

export default LifecycleManager;

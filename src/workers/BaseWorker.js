import { workerConfig } from "../config.js";

export class BaseWorker {
  constructor(name, options = {}) {
    this.name = name;
    this.pollIntervalMs = options.pollIntervalMs ?? workerConfig.pollIntervalMs;
    this.heartbeatIntervalMs = options.heartbeatIntervalMs ?? workerConfig.heartbeatIntervalMs;
    this.active = false;
    this.tasksProcessed = 0;
    this.lastHeartbeat = null;
    this._pollTimer = null;
    this._heartbeatTimer = null;
  }

  async fetchTask() {
    return null;
  }

  async processTask(task) {
    throw new Error(`${this.name}: processTask() not implemented`);
  }

  async start() {
    this.active = true;
    this._startHeartbeat();
    this._poll();
  }

  async stop() {
    this.active = false;
    clearTimeout(this._pollTimer);
    clearInterval(this._heartbeatTimer);
    console.log(`[${this.name}] Stopped. Tasks processed: ${this.tasksProcessed}`);
  }

  _startHeartbeat() {
    this._heartbeatTimer = setInterval(() => {
      this.lastHeartbeat = new Date().toISOString();
      console.log(`[${this.name}] Heartbeat ✓ | tasks=${this.tasksProcessed} | active=${this.active}`);
    }, this.heartbeatIntervalMs);
  }

  async _poll() {
    if (!this.active) return;
    try {
      const task = await this.fetchTask();
      if (task) {
        await this.processTask(task);
        this.tasksProcessed++;
        setImmediate(() => this._poll());
        return;
      }
    } catch (err) {
      console.error(`[${this.name}] Error:`, err.message);
    }
    this._pollTimer = setTimeout(() => this._poll(), this.pollIntervalMs);
  }

  status() {
    return {
      name: this.name,
      active: this.active,
      tasksProcessed: this.tasksProcessed,
      lastHeartbeat: this.lastHeartbeat,
    };
  }
}

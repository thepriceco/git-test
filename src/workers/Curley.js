import { BaseWorker } from "./BaseWorker.js";
import { arConfig } from "../config.js";

const taskQueue = [];

export function enqueueTask(task) {
  taskQueue.push({ ...task, enqueuedAt: Date.now() });
}

export class Curley extends BaseWorker {
  constructor(options = {}) {
    super("Curley", options);
    this.arEnv = arConfig.env;
  }

  async fetchTask() {
    return taskQueue.shift() ?? null;
  }

  async processTask(task) {
    const elapsed = Date.now() - task.enqueuedAt;
    console.log(`[Curley] Processing task type="${task.type}" queueWait=${elapsed}ms env=${this.arEnv}`);
    switch (task.type) {
      case "ar:render": await this._renderAR(task.payload); break;
      case "ar:sync":   await this._syncAR(task.payload);   break;
      case "ar:cleanup": await this._cleanupAR(task.payload); break;
      default: console.warn(`[Curley] Unknown task type: ${task.type}`);
    }
  }

  async _renderAR(payload) {
    await sleep(20 + Math.random() * 80);
    console.log(`[Curley] AR render complete: scene=${payload?.scene ?? "default"}`);
  }

  async _syncAR(payload) {
    await sleep(10 + Math.random() * 40);
    console.log(`[Curley] AR sync complete: target=${payload?.target ?? "unknown"}`);
  }

  async _cleanupAR(payload) {
    await sleep(5);
    console.log(`[Curley] AR cleanup complete: session=${payload?.sessionId ?? "?"}`);
  }
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

import { workerConfig } from "../config.js";

export class WorkerPool {
  constructor(workerFactory) {
    this.workers = new Map();
    this.workerFactory = workerFactory;
    this.running = false;
  }

  register(name, options = {}) {
    const worker = this.workerFactory(name, options);
    this.workers.set(name, worker);
    return worker;
  }

  async startAll() {
    this.running = true;
    const startPromises = [...this.workers.entries()].map(([name, worker]) => {
      console.log(`[WorkerPool] Starting worker: ${name}`);
      return worker.start();
    });
    await Promise.all(startPromises);
  }

  async stopAll() {
    this.running = false;
    const stopPromises = [...this.workers.entries()].map(([name, worker]) => {
      console.log(`[WorkerPool] Stopping worker: ${name}`);
      return worker.stop();
    });
    await Promise.all(stopPromises);
  }

  status() {
    const result = {};
    for (const [name, worker] of this.workers) {
      result[name] = worker.status();
    }
    return result;
  }
}

import { arConfig } from "../config.js";
import { enqueueTask } from "../workers/Curley.js";

const pendingBatch = [];

export class ArPlayground {
  constructor() {
    this.env = "playground";
    this.experiments = new Map();
  }

  addExperiment(id, config = {}) {
    const experiment = {
      id,
      scene: config.scene ?? "sandbox",
      createdAt: Date.now(),
      apiKey: arConfig.apiKey,
    };
    this.experiments.set(id, experiment);
    pendingBatch.push({ type: "ar:render", payload: { scene: experiment.scene } });
    console.log(`[AR Playground] Experiment added: ${id}`);
    return experiment;
  }

  flushBatch() {
    const tasks = pendingBatch.splice(0);
    for (const task of tasks) enqueueTask(task);
    console.log(`[AR Playground] Flushed ${tasks.length} tasks to worker queue`);
  }

  clearExperiments() {
    for (const id of this.experiments.keys()) enqueueTask({ type: "ar:cleanup", payload: { sessionId: id } });
    this.experiments.clear();
    console.log("[AR Playground] All experiments cleared");
  }

  listExperiments() {
    return [...this.experiments.values()];
  }
}

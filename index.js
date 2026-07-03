import { arConfig, workerConfig } from "./src/config.js";
import { WorkerPool } from "./src/workers/WorkerPool.js";
import { Curley, enqueueTask } from "./src/workers/Curley.js";
import { ArWorkplace } from "./src/ar/workplace.js";
import { ArPlayground } from "./src/ar/playground.js";

async function main() {
  console.log(`=== AR Workers Starting [env=${arConfig.env}] ===`);
  console.log(`Worker config: concurrency=${workerConfig.concurrency}, poll=${workerConfig.pollIntervalMs}ms`);

  const pool = new WorkerPool((name, opts) => new Curley(opts));
  pool.register("Curley", { pollIntervalMs: 200, heartbeatIntervalMs: 5000 });

  for (let i = 2; i <= workerConfig.concurrency; i++) {
    pool.register(`Curley-${i}`, { pollIntervalMs: 200 + i * 50, heartbeatIntervalMs: 7000 });
  }

  await pool.startAll();

  if (arConfig.env === "playground") {
    bootPlayground();
  } else {
    bootWorkplace();
  }

  process.on("SIGINT", async () => {
    console.log("\n=== Shutting down ===");
    await pool.stopAll();
    console.log("Pool status:", JSON.stringify(pool.status(), null, 2));
    process.exit(0);
  });
}

function bootWorkplace() {
  const workplace = new ArWorkplace();
  workplace.createSession("ws-001", { scene: "office-floor-3" });
  workplace.syncSession("ws-001", { position: [0, 1.6, -2] });

  setInterval(() => {
    const sessionId = `ws-${Date.now()}`;
    workplace.createSession(sessionId, { scene: "meeting-room" });
    setTimeout(() => workplace.closeSession(sessionId), 3000);
  }, 4000);

  console.log("[Workplace] Running. Press Ctrl+C to exit.");
}

function bootPlayground() {
  const playground = new ArPlayground();
  playground.addExperiment("exp-alpha", { scene: "sandbox-a" });
  playground.addExperiment("exp-beta", { scene: "sandbox-b" });
  playground.flushBatch();

  setInterval(() => {
    const id = `exp-${Date.now()}`;
    playground.addExperiment(id, { scene: "dynamic" });
    playground.flushBatch();
  }, 6000);

  console.log("[Playground] Running. Press Ctrl+C to exit.");
}

main().catch((err) => {
  console.error("Fatal:", err.message);
  process.exit(1);
});

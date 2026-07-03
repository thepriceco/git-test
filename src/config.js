import { config } from "dotenv";
config();

function required(key) {
  const val = process.env[key];
  if (!val) throw new Error(`Missing required env var: ${key}`);
  return val;
}

export const arConfig = {
  apiKey: required("AR_API_KEY"),
  apiSecret: required("AR_API_SECRET"),
  env: process.env.AR_ENV || "workplace",
};

export const workerConfig = {
  concurrency: parseInt(process.env.WORKER_CONCURRENCY || "4", 10),
  pollIntervalMs: parseInt(process.env.WORKER_POLL_INTERVAL_MS || "500", 10),
  heartbeatIntervalMs: parseInt(process.env.WORKER_HEARTBEAT_INTERVAL_MS || "5000", 10),
  queueUrl: process.env.QUEUE_URL || "redis://localhost:6379",
};

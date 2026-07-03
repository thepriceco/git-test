import { arConfig } from "../config.js";
import { enqueueTask } from "../workers/Curley.js";

export class ArWorkplace {
  constructor() {
    this.env = "workplace";
    this.sessions = new Map();
  }

  createSession(sessionId, options = {}) {
    const session = {
      id: sessionId,
      createdAt: Date.now(),
      scene: options.scene ?? "default-workplace",
      apiKey: arConfig.apiKey,
    };
    this.sessions.set(sessionId, session);
    console.log(`[AR Workplace] Session created: ${sessionId}`);
    enqueueTask({ type: "ar:render", payload: { scene: session.scene } });
    return session;
  }

  syncSession(sessionId, data) {
    if (!this.sessions.has(sessionId)) throw new Error(`[AR Workplace] Unknown session: ${sessionId}`);
    enqueueTask({ type: "ar:sync", payload: { target: sessionId, data } });
  }

  closeSession(sessionId) {
    if (this.sessions.delete(sessionId)) {
      enqueueTask({ type: "ar:cleanup", payload: { sessionId } });
      console.log(`[AR Workplace] Session closed: ${sessionId}`);
    }
  }

  activeSessions() {
    return [...this.sessions.keys()];
  }
}

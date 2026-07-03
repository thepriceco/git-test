# 00 — START HERE

🟥 **BEFORE ANYTHING ELSE — run DAILY_BOOTSTRAP**

```bash
gh auth status >/dev/null 2>&1 || gh auth login
gh repo clone thepriceco/claude-memory ~/Developer/claude-memory 2>/dev/null || \
  git -C ~/Developer/claude-memory pull --rebase --autostash
bash ~/Developer/claude-memory/node-bootstrap.sh
```

**Git is source of truth. No session starts without pulling memory first.**

Full protocol → `_PROGRAM_MANAGEMENT/DAILY_BOOTSTRAP.md`
Agent instructions → `AGENTS.md`
System docs → `M3_M4_SYSTEM.md`

---

## Current Priority (as of 2026-07-02)

### 🔴 Fleet RED — Deploy immediately

1. **Fix ai-router canary** — `ai-router/src/index.js`, `dispatchAgent()`:
   ```js
   if (!errorFlag && result && typeof result === "object") result.live = true;
   ```
   Then `wrangler deploy --name ai-router`

2. **Set RESEND_API_KEY** on task-orchestrator:
   ```bash
   wrangler secret put RESEND_API_KEY --name task-orchestrator
   ```

Full audit → `M4_STATUS_REPORT.md`
Full system doc → `M3_M4_SYSTEM.md`

---

## Repo Map

| Repo | Node | Lane |
|---|---|---|
| `thepriceco/claude-memory` | all | Shared brain / SSOT |
| `thepriceco/git-test` | M4 | Workers, AR infra, fleet audit |
| StormCloudMobile | M3 | iOS/TestFlight |
| water-loss-field-capture | M3 | Field capture |
| stormcloud-v2 | M4 | Production web |

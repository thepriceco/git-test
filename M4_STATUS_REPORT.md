# M4 Status Report — 2026-07-02

```
NODE:    M4 (Claude Code web session)
AGENT:   Claude Sonnet 4.6
DATE:    2026-07-02 ~23:00 UTC
AUTH:    Cloudflare MCP ✓ | GitHub MCP ✓ | claude-memory UNAVAILABLE (gh CLI missing)
```

---

## Fleet Status: 🔴 RED — Persistent for 1+ hours (every 5-min cron check)

| Check | Status | Detail |
|---|---|---|
| agent_endpoints | ✅ GREEN | 9/9 agents live |
| capabilities | ✅ GREEN | 158 active caps |
| agents_active | ✅ GREEN | 9/9 active |
| source_truth_tasks | ✅ GREEN | 177 business tasks seeded |
| migrations | ✅ GREEN | All 4 tables present |
| task_executor | ✅ GREEN | 210 open / 0 blocked |
| workers | ✅ GREEN | 5/5 core workers reachable |
| calendar_sync | ⚠️ YELLOW | `ms_inbox_state.last_checked` null — Microsoft Graph OAuth not completing |
| **canary_dispatch** | 🔴 **RED** | **Malcolm canary returns `live=false` — sole RED trigger** |

**Claims:** 76 total, 75 active, 1 dead.  
**Curley:** 7,116 `agent_execute` events logged — active and staying busy. ✅

---

## Priority Fixes

### 🔴 Fix 1 — Canary RED (malcolm `live=false`) — DEPLOY NOW

**Root cause:** `agent-supervisor` checks `jr?.result?.live` but `ai-router`'s
`callWorkersAI` never includes `live` in its return object. Fleet has been RED
on every 5-minute cron tick.

**Fix A — `ai-router/src/index.js`, `dispatchAgent()` before the final `return json({...})`:**

```js
// Add this line before the return at ~line 2436:
if (!errorFlag && result && typeof result === "object") result.live = true;
```

**Fix B (defense-in-depth) — `agent-supervisor/src/index.js`, canary check:**

```js
// Change:
canary_live = jr?.result?.live ? 1 : 0;
// To:
canary_live = (jr?.ok && jr?.result && !jr?.result?.error) ? 1 : 0;
```

Deploy both: `wrangler deploy` on `ai-router` and `agent-supervisor`.

---

### 🔴 Fix 2 — Emails Failing — SET SECRET NOW

**Error from D1 (`activity_log`):**
```
"no email provider configured — set RESEND_API_KEY (preferred)
 or wire a Send Email binding (SEND_EMAIL)"
```

`task-orchestrator` sends claim emails but `RESEND_API_KEY` is **not set**.  
Note: `storm-cloud-web` uses `RESEND_KEY` (different var name, different worker).

```bash
wrangler secret put RESEND_API_KEY --name task-orchestrator
```

Failed templates: `engagement_lor`, `engagement_authorization_carrier_signed`,
`inspection_homeowner_prep`, `inspection_pre_confirmation`, `engagement_signed_thanks`.

---

### ⚠️ Fix 3 — MAIL_FROM Invalid Default

`storm-cloud-web/src/index.js` ~line 21150: `env.MAIL_FROM || "office.com"` —
`"office.com"` is not a valid from address.

```bash
# Set in wrangler.toml or as env var:
MAIL_FROM = "noreply@thepriceco.com"
```

---

### ⚠️ Fix 4 — Calendar Cutoff Stale (storm-cloud-web)

`storm-cloud-web/src/index.js` ~lines 20789 and 20794:
```js
// Current (stale hardcoded date):
WHERE e.start >= '2026-05-01'
// Fix — rolling window:
WHERE e.start >= datetime('now', '-90 days')
```

---

### ⚠️ Fix 5 — Microsoft Graph Calendar Sync YELLOW

`ms_inbox_state.last_checked` = NULL in D1. OAuth consent not completing.
Run consent flow or check token expiry.

---

### ℹ️ Fix 6 — Curley Missing /health Endpoint

`curly-logger/src/index.js` — add before the route switch:
```js
if (key === "GET /health" || key === "GET /") {
  return json({ ok: true, worker: "curly-logger", status: "active" });
}
```

---

### ℹ️ Fix 7 — stormcloud-esign Hardcodes

| Issue | Fix |
|---|---|
| Rep name `"Jay Price"` hardcoded | Read from session/form field |
| Brand `"Badgerland representative"` | Replace with `"Price Co. representative"` |
| PACKETS list static | Move to R2/KV config |

---

## API Keys Audit

| Secret | Worker | Status |
|---|---|---|
| `RESEND_API_KEY` | `task-orchestrator` | ❌ **MISSING** — emails failing |
| `RESEND_KEY` | `storm-cloud-web` | ✅ Appears set |
| `MAIL_FROM` | `storm-cloud-web` | ❌ Unset — defaults to invalid `"office.com"` |
| `REP_KEY` | `stormcloud-esign` | ✅ Assumed set |
| `ACCESS_KEY` | `storm-cloud-web` | ✅ Assumed set |
| `ALERT_WEBHOOK` | `agent-supervisor` | ⚠️ Unknown — if unset, RED alerts silently dropped |
| `GOOGLE_CLIENT_ID/SECRET` | `storm-cloud-web` | ✅ Set |
| `ELEVENLABS_KEY` | `storm-cloud-web` | ⚠️ Unknown |

---

## Cloudflare Workers Inventory (45 total)

### Core Fleet
| Worker | Last Modified | Role |
|---|---|---|
| `ai-router` | 2026-06-09 | Routes all agent API calls |
| `task-orchestrator` | 2026-06-09 | Claim lifecycle, cron */5 |
| `agent-registry` | 2026-06-07 | Agent/capability registry |
| `storm-cloud-mobile-api` | 2026-06-29 | Mobile API |
| `curly-logger` (Curley) | 2026-05-29 | Event/activity logger |

### Production App Workers
| Worker | Last Modified | Role |
|---|---|---|
| `storm-cloud-web` | **2026-07-02 19:26 UTC** | Main CRM + SPA frontend |
| `stormcloud-esign` | **2026-07-02 20:28 UTC** | PDF e-signature flow |

### D1 Databases
| Database | Size | Role |
|---|---|---|
| `alpine_hub` | 90 MB | Main production DB |
| `priceco-claims-crm` | 100 KB | CRM |
| `ai-hub-db` | 110 KB | AI routing/registry |
| `priceco-site-content` | 36 KB | Site content |
| `storm_feedback` | 36 KB | Feedback |
| `malcolm_command_center` | 12 KB | Malcolm agent |

### KV Namespaces
- `priceco-sessions`
- `priceco-token-vault` ← API keys live here
- `priceco-site-config`

---

## Activity Log Snapshot (alpine_hub)

| Event Type | Count |
|---|---|
| `agent_execute` | 7,116 |
| `fleet_health_red` | 6,652 |
| `tool_direct` | 451 |
| `task_executed` | 131 |
| `email_send_retry` | 30 |
| `email_send_failed` | 15 |

6,652 `fleet_health_red` events = fleet persistently RED. Fixing the canary
clears this immediately on next cron tick.

---

```
GLOBAL MEMORY UPDATED:              NO (claude-memory unreachable)
SAFE TO CONTINUE FROM ANOTHER NODE: NO — pending Fix 1 + Fix 2 deployment
M4 ACTION REQUIRED:
  1. Deploy ai-router canary fix (result.live = true)
  2. wrangler secret put RESEND_API_KEY --name task-orchestrator
  3. Set MAIL_FROM=noreply@thepriceco.com on storm-cloud-web
  4. Complete Microsoft Graph OAuth for calendar sync
```

# PRICENET — Daily Bootstrap Protocol

**Git is source of truth. No session starts without pulling memory first.**

## FIRST THING ON ANY MACHINE — paste this block:

```bash
gh auth status >/dev/null 2>&1 || gh auth login
gh repo clone thepriceco/claude-memory ~/Developer/claude-memory 2>/dev/null || \
  git -C ~/Developer/claude-memory pull --rebase --autostash
bash ~/Developer/claude-memory/node-bootstrap.sh
```

## LAST THING before you stop — push line:

```bash
cd ~/Developer/claude-memory && git add -A && git commit -m "session end $(date +%Y-%m-%d)" && git push
```

---

## Rule: Git is source of truth

- No memory sync = no authority
- No node tag = incomplete report
- No repo commit = not done
- No PR/commit reference = unverifiable
- No M4 notification = gate not closed
- No lane assignment = do not act

---

## Node/Lane Table

| Node | Role | Lane |
|---|---|---|
| M4 | Master control | Production web, Cloudflare workers, D1, releases |
| M3 | Always-on agent station | iOS/mobile, TestFlight, Xcode, field capture |
| Claude | Architecture, review, planning, reconciliation | Both nodes |
| Codex | Code execution, tests, PRs, fixes | M3 lane |

## Repo Map

| Repo | Node | Lane |
|---|---|---|
| `thepriceco/claude-memory` | all | Shared brain / SSOT |
| `thepriceco/git-test` | M4 | Workers, AR infra, fleet audit |
| StormCloudMobile | M3 | iOS/TestFlight |
| water-loss-field-capture | M3 | Field capture |
| fastmaps | M3 | Mobile maps |
| stormcloud-v2 | M4 | Production web |

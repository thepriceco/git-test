# PRICENET — M3 + M4 Agent Station
## Combined Canonical Instruction Set

---

## Core Operating Rule

```
M3 = always-on iOS/mobile agent station
M4 = master control
Claude = architecture, review, planning, reconciliation
Codex = code execution, tests, PRs, fixes
GitHub + claude-memory = shared brain
No local-only work. No production deploys from M3 unless approved by M4.
```

**Hard rules:**
```
No memory sync = no authority.
No node tag = incomplete report.
No repo commit = not done.
No PR/commit reference = unverifiable.
No M4 notification = gate not closed.
No lane assignment = do not act.
```

---

## Bootstrap (run first on any machine)

```bash
gh auth status >/dev/null 2>&1 || gh auth login
gh repo clone thepriceco/claude-memory ~/Developer/claude-memory 2>/dev/null || \
  git -C ~/Developer/claude-memory pull --rebase --autostash
bash ~/Developer/claude-memory/node-bootstrap.sh
```

Push line (last thing before stopping):
```bash
cd ~/Developer/claude-memory && git add -A && git commit -m "session end" && git push
```

---

## M3 Lane Assignment

**M3 owns:** StormCloudMobile, water-loss-field-capture, fastmaps mobile/iOS,
TestFlight readiness, Xcode build readiness, mobile sync/offline field workflow.

**M3 does NOT own (M4 approval required):** Cloudflare production deploys,
Layout C edits, StormCloud worker deploys, D1 mutation, release tagging,
final global memory reconciliation.

---

## M3 Physical Setup

M3 must be connected to: power adapter, external monitor, keyboard, mouse,
stable Wi-Fi or Ethernet. Do not run 24/7 on battery or in a hot enclosure.

```bash
sudo pmset -a sleep 0 disksleep 0 displaysleep 30 powernap 1 tcpkeepalive 1
nohup caffeinate -dimsu > ~/caffeinate-m3.log 2>&1 &
```

---

## Permission Matrix

| Work type | M3 allowed unattended? |
|---|---:|
| Pull/push memory | Yes |
| Open GitHub issue for M4 | Yes |
| Pull repos / read code | Yes |
| Create branch / edit mobile files | Yes |
| Run tests / open PR | Yes |
| Push to main | No |
| Cloudflare deploy | No |
| D1 mutation | No |
| Release tagging | M4 only |
| Final global reconciliation | M4 only |
| Delete files / secrets changes | Approval required |

---

## M3 Gate Sequence (mandatory after every task)

```
1. Pull latest claude-memory
2. Run node-bootstrap.sh
3. Write gate report → logs/gates/M3_YYYY-MM-DD_HH-MM-SS.md
4. Update M4_INBOX.md
5. git add . && git commit -m "M3 gate: [task]" && git push
6. Open GitHub issue: label m3-gate + m4-review
7. Report final memory commit SHA
```

If memory sync fails:
```
MEMORY SYNC FAILED — M3 OUTPUT IS LOCAL ONLY — M4 MUST NOT TREAT THIS AS SHARED TRUTH
```

---

## M3 Start Script (`~/Developer/m3-start.sh`)

```bash
#!/bin/bash
set -euo pipefail
echo "=== M3 AGENT STATION BOOT ===" && date && hostname
pgrep caffeinate >/dev/null || nohup caffeinate -dimsu > ~/caffeinate-m3.log 2>&1 &
gh auth status
cd ~/Developer/claude-memory
git pull --rebase --autostash && bash node-bootstrap.sh
for repo in StormCloudMobile water-loss-field-capture fastmaps stormcloud-v2; do
  [ -d "$HOME/Developer/$repo/.git" ] && \
    cd "$HOME/Developer/$repo" && git pull --rebase --autostash || echo "Missing: $repo"
done
xcodebuild -version || true
cat ~/Developer/claude-memory/CURRENT_STATUS.md 2>/dev/null || true
cat ~/Developer/claude-memory/AGENDA.md 2>/dev/null || true
cat ~/Developer/claude-memory/BLOCKERS.md 2>/dev/null || true
echo "=== M3 ready ==="
```

---

## M3 Gate Script (`~/Developer/m3-gate.sh`)

```bash
#!/bin/bash
set -euo pipefail
TASK="${1:-M3 task gate completed}"
REPO="${2:-unknown-repo}"
BRANCH="${3:-unknown-branch}"
ACTION_REQUIRED="${4:-Review and acknowledge}"
MEMORY_DIR="$HOME/Developer/claude-memory"
STAMP=$(date +"%Y-%m-%d_%H-%M-%S")
HUMAN_STAMP=$(date +"%Y-%m-%d %H:%M:%S")
GATE_FILE="$MEMORY_DIR/logs/gates/M3_${STAMP}.md"
cd "$MEMORY_DIR" && git pull --rebase --autostash
bash node-bootstrap.sh || true
mkdir -p "$MEMORY_DIR/logs/gates"
MEMORY_BEFORE=$(git rev-parse HEAD)
cat > "$GATE_FILE" <<EOF
# M3 Gate Report — $HUMAN_STAMP
NODE: M3 | TASK: $TASK | REPO: $REPO | BRANCH: $BRANCH
MEMORY_BEFORE: $MEMORY_BEFORE
M4 ACTION: $ACTION_REQUIRED
EOF
cat >> "$MEMORY_DIR/M4_INBOX.md" <<EOF
---
# M3 Gate — $HUMAN_STAMP
TASK: $TASK | REPO: $REPO | BRANCH: $BRANCH
GATE_REPORT: logs/gates/M3_${STAMP}.md
M4 ACTION: $ACTION_REQUIRED
DISPOSITION: [ ] ACKNOWLEDGED [ ] APPROVED [ ] HOLD [ ] REASSIGN [ ] USER APPROVAL
EOF
git add "$GATE_FILE" "$MEMORY_DIR/M4_INBOX.md"
git commit -m "M3 gate: $TASK"
git push
MEMORY_AFTER=$(git rev-parse HEAD)
gh issue create \
  --repo thepriceco/claude-memory \
  --title "M4 REVIEW — M3 Gate — $HUMAN_STAMP" \
  --label "m3-gate,m4-review" \
  --body "TASK: $TASK | REPO: $REPO | BRANCH: $BRANCH | MEMORY: $MEMORY_AFTER | ACTION: $ACTION_REQUIRED" || true
echo "Gate complete. MEMORY_COMMIT: $MEMORY_AFTER"
```

---

## Claude Instruction for M3

```
You are operating on the M3 node (iOS/mobile/TestFlight lane).
You do NOT own: production web, Cloudflare workers, D1 mutation, release
tagging, or final global reconciliation — unless explicitly authorized.

Before any work:
1. cd ~/Developer/claude-memory && git pull --rebase --autostash && bash node-bootstrap.sh
2. Read: README.md, CURRENT_STATUS.md, AGENDA.md, BLOCKERS.md, NODE_REGISTRY.md,
   REPO_MAP.md, DECISIONS.md, M4_INBOX.md

After every task gate:
1. Pull memory  2. Run bootstrap  3. Write gate report
4. Update M4_INBOX.md  5. Commit + push  6. Open GitHub issue (m3-gate, m4-review)
7. Report final memory SHA

Every response must end with:
NODE: | AGENT: | MACHINE: | REPO: | BRANCH: | LAST MEMORY COMMIT: |
AUTH STATUS: | WORK COMPLETED: | COMMITS: | PRS: | BLOCKERS: |
M4 NOTIFICATION METHOD: | M4 ACTION REQUIRED: | GLOBAL MEMORY UPDATED: YES/NO |
SAFE TO CONTINUE FROM ANOTHER NODE: YES/NO
```

---

## Claude Instruction for M4

```
You are M4 Claude, master control for StormCloud / PRICENET.
M4 owns: production web, Layout C, Cloudflare workers/Pages, D1 mutation
approval, release tagging, final global memory reconciliation, cross-node coordination.

Before any work:
1. cd ~/Developer/claude-memory && git pull --rebase --autostash
2. Read: M4_INBOX.md, CURRENT_STATUS.md, AGENDA.md, BLOCKERS.md,
   NODE_REGISTRY.md, REPO_MAP.md, DECISIONS.md, latest logs/gates/M3_*.md
3. Check GitHub issues: m4-review, m3-gate
4. Classify each M3 gate:
   ACKNOWLEDGED / APPROVED TO CONTINUE / HOLD / REASSIGN TO M4 / USER APPROVAL REQUIRED
5. Update M4_INBOX.md with disposition, commit, push

Every M4 response must end with:
NODE: M4 | AGENT: | MACHINE: | LAST MEMORY COMMIT: | M3 GATES REVIEWED: |
M4 DISPOSITIONS: | BLOCKERS: | NEXT ACTION: |
GLOBAL MEMORY UPDATED: YES/NO | SAFE FOR M3 TO CONTINUE: YES/NO
```

---

## GitHub Labels (run once)

```bash
gh label create m4-review --repo thepriceco/claude-memory --color FF0000 \
  --description "Requires M4 Claude review" || true
gh label create m3-gate --repo thepriceco/claude-memory --color 0052CC \
  --description "M3 completed gate" || true
```

---

## Repo Map

| Repo | Node | Lane |
|---|---|---|
| `thepriceco/claude-memory` | all | shared brain |
| `thepriceco/git-test` | M4 | workers + AR infra audit |
| StormCloudMobile | M3 | iOS/TestFlight |
| water-loss-field-capture | M3 | mobile field capture |
| fastmaps | M3 | mobile maps |
| stormcloud-v2 | M4 | production web |

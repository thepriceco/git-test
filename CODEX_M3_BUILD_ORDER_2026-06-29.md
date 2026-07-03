# Codex M3 Build Order — 2026-06-29

## MANDATORY: Run DAILY_BOOTSTRAP first (Steps 1–8)

**Git is source of truth. Do this before touching any code.**

```bash
# Step 1: Auth
gh auth status >/dev/null 2>&1 || gh auth login

# Step 2: Pull shared memory
gh repo clone thepriceco/claude-memory ~/Developer/claude-memory 2>/dev/null || \
  git -C ~/Developer/claude-memory pull --rebase --autostash

# Step 3: Bootstrap
bash ~/Developer/claude-memory/node-bootstrap.sh

# Step 4: Read memory
cat ~/Developer/claude-memory/CURRENT_STATUS.md
cat ~/Developer/claude-memory/AGENDA.md
cat ~/Developer/claude-memory/BLOCKERS.md
cat ~/Developer/claude-memory/M4_INBOX.md

# Step 5: Confirm node
echo "NODE: M3 | MACHINE: $(hostname) | DATE: $(date)"

# Step 6: Pull target repos
for repo in StormCloudMobile water-loss-field-capture fastmaps stormcloud-v2; do
  [ -d "$HOME/Developer/$repo/.git" ] && \
    cd "$HOME/Developer/$repo" && git pull --rebase --autostash || echo "Missing: $repo"
done

# Step 7: Check Xcode
xcodebuild -version || echo "Xcode not configured"

# Step 8: Confirm ready
echo "=== BOOTSTRAP COMPLETE — SAFE TO BEGIN WORK ==="
```

**No work begins until Steps 1–8 complete without error.**

---

## M3 Build Phases

### Phase 1 — Mobile Foundation
- [ ] StormCloudMobile project compiles cleanly (`xcodebuild build`)
- [ ] water-loss-field-capture field capture flow works offline
- [ ] fastmaps tile loading and GPS integration tested

### Phase 2 — TestFlight Readiness
- [ ] Bundle ID and provisioning profile confirmed
- [ ] Version bump and build number set
- [ ] Archive builds without warnings
- [ ] TestFlight upload succeeds

### Phase 3 — Mobile Sync Testing
- [ ] Offline workflow: capture → queue → sync on reconnect
- [ ] API endpoints tested against `storm-cloud-mobile-api`
- [ ] Error states handled gracefully

### Phase 4 — Gate and Handoff
- [ ] All tests passing
- [ ] PR opened targeting main
- [ ] `~/Developer/m3-gate.sh` run — memory pushed, M4 notified
- [ ] GitHub issue opened with labels `m3-gate` + `m4-review`

---

## Gate Rule

M3 Codex does not finish a phase by saying "done."
M3 finishes a phase only after running `m3-gate.sh` and receiving
`SAFE FOR M3 CODEX TO CONTINUE: YES` from M4.

If M4 is unavailable, wait. Do not proceed unilaterally into the next phase.

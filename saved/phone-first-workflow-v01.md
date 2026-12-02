# Pocket Beasts — phone-first workflow v0.1
Date: 2026-12-02. Proposed amendment to AGENTS.md; existing production approval rules remain binding until explicitly adopted.

## Branches and storage
- main: stable reference, no unreviewed production changes.
- work/phone-first-development: active incremental development, runnable experiments and reviewable commits. Do not merge automatically.
- saved/: visual candidates, rejected alternatives, experimental code and reports; keep candidate art out of production runtime.
- assets/, game/, tests/, docs/: approved production materials only under current AGENTS.md. A branch is not permission to bypass that contract.

## Approval by impact, not by file
Proposed delegated scope: routine fixes, local refactoring, test additions, documentation corrections, asset metadata and candidate integration inside isolated previews may proceed without individual approval, provided they preserve approved behavior. Commit in small reversible batches; report tests and changes.
Owner decision required for new visual direction, final hero/UI art promotion, material gameplay or economy changes, paid features, engine selection, new dependencies, production promotion and releases. Group related decisions into one review. Explicit rejection preserves the candidate as rejected; silence is not approval.
Do not interpret approval of this workflow as approval of particular assets or ruleset numbers.

## Iteration
1. Read actual tree, AGENTS, GDD, architecture and latest experiment before work.
2. Select one measurable task from roadmap; keep unrelated files intact.
3. Create candidate art/code in isolated preview. For visual candidates provide preview, stable ID, version, dimensions/alpha/anchors where appropriate, provenance and known defects. Preserve previous accepted visual assets.
4. Run accessible headless tests or simulation; validate references, state invariants and mobile layout where possible. Separate actual results from skipped checks.
5. Commit reviewable change to work branch. Record changed paths, seed/ruleset, tests, limitations and manual PC steps.
6. Owner reviews batches on phone; on PC fetch branch and play preview, report visual and gameplay defects. Promote explicitly approved candidates only; merge after review and regression checks.

## First priorities
- Inventory current remote and local M5 art; verify asset manifest and launch path without claiming unseen local files exist.
- Keep Whispering Grove browser preview as the quick iteration surface, not a commitment to final engine.
- Prototype manual placement of summoned owned heroes and class synergies in isolated experiments; compare with existing automatic deployment without silently changing GDD.
- Compare baseline seeded RNG to a constrained, versioned ruleset using headless simulation: summon distribution, miss streaks, win rate, wave duration and resource flow. Do not vary odds based on purchases.
- Validate full battle → reward → collection/upgrade → next battle cycle before broad content expansion. Numeric targets and final engine remain open.
- PC/device QA: real browser rendering, input, save/reload, asset alignment, performance. Mobile export is a later gate.

## Batch report
Commit / changed files / visual preview if relevant / actual tests and exit status / failed or skipped checks / decisions needed / next task. No fake test results, no automatic merge, no silent promotion. Public repo: no credentials or private data.

## Proposed simplified permanent rule
Approve the design and milestone scope once; delegate reversible technical work inside that scope; require explicit approval only for material design changes, production promotion and release. Update AGENTS.md only after the owner accepts this rule.

# Implementation plan for Codex — Pocket Beasts v0.1

Read AGENTS.md, GAME-DESIGN.md, ARCHITECTURE.md, architecture/DOMAIN-CONTRACTS.md, architecture/VALIDATION.md and ECONOMY.md. Research is a reference, not a binding contract. This is a proposed execution plan, not completed work.

## M0 — inspect and select
Inspect actual tree, current branch, available Godot/SDK and CI environment. Confirm Godot 4.x/GDScript choice with owner; record exact version and target export platform. Do not assume generated PNGs exist in Git: remote tree at preparation had documentation only. Check user-local approved assets when available. Present diff plan and scope; no dependencies without justification. Keep unapproved prototype in saved/experiments/core-v01/ with self-contained headless harness; promotion requires explicit approval. No use of saved/ by production.

## M1 — deterministic slot kernel
Implement typed data records, catalog validator, seeded RNG, pure line evaluator, frozen roster. Fixtures for three owned heroes, exact 8-line board evaluator. No UI, no actual art required. Run S01–S05, S07; verify expected line count mathematically and by enumeration at least N=3. Deliver deterministic output and tests, not claims.

## M2 — command and combat vertical loop
Add run controller, integer energy, sequential command dispatch, bounded spawn queue, basic enemy wave and auto attack, base HP, timeout, terminal state, unique wave reward. Implement one melee and one ranged behavior, generic placeholders. Add deterministic replay. Validate S06/S08/S09/C01–C06; prove no silent queue loss or free reroll. No Nudge, wildcard, rarity, skill tree, ads or backend.

## M3 — persistent profile and economy
Implement owned roster, direct unlock/upgrade, stage gate, versioned save envelope, atomic/recoverable writes with backups, pause/background checkpoint and resume. No external database. Run E01–E04/P01–P04; simulate process interruption. Deliver full headless cycle start → spin → combat → reward → upgrade → save/reload.

## M4 — first portrait battle screen
After explicit promotion approval, implement actual Godot project and presentation scenes as thin views. Display status, enemies/units, compact slot, energy and SUMMON. Use placeholders when art unavailable/unapproved; never import saved/. Connect spin_id to line highlight and summon event. Render 360×800 and 390×844 layouts. Input must not change model through animations. Verify rapid taps, pause and resume. Add map/collection/profile/roster/result screens only as needed for complete loop.

## M5 — content vertical slice
Add approved art manifest and import validator. Integrate capybara paladin, turtle guardian and duck mage first as proposed role trio; then fox, owl, hamster after validation. Add Whispering Grove with three enemy candidates and Giant Mushroom Lord; number/wave patterns provisional. Separate portrait, reel icon, battlefield sprite, environment, UI and VFX. Run A01/A02 and compare device performance. No copied Slotbound assets.

## M6 — simulation and mobile QA
Run reproducible baseline simulations and limited variants using validation protocol; report uncertainty, failure causes, resource flow, first summon latency. Playtest actual mobile UI. Freeze chosen ruleset only after owner review. Ship a test build only if export actually succeeds; report missing SDK/device constraints. Then consider optional mechanics individually (duplicate strengthening, Nudge, wildcard, blessings, formation).

## Ready-to-use Codex brief

Implement M0 then M1 only; do not silently proceed to later milestones. Inspect actual repository before changing files. Follow approval workflow: candidate code in saved/experiments/core-v01/, isolated from production, until approval. Implement a minimal deterministic slot kernel, no framework or external dependencies. Provide reproducible headless tests for all eight paylines, overlapping matches, all-nine, zero matches, ownership validation and seeded repeatability. Use provisional data from DOMAIN-CONTRACTS, do not redefine approved mechanics. Report exact test commands and output, actual limitations, changed paths and proposed next step. Do not claim results not run. Keep changes small and reversible. If engine is not installed, report blocker and deliver reviewable code/test fixtures only, no fake pass.

## Definition of first playable slice
One player can start an eligible stage with owned heroes, spin using earned/regenerating run resource, see line-based summons, automatically fight, finish or fail, receive exactly-once earned reward, upgrade hero, save/reopen and repeat. No network required. Art approval, actual device profiling and export are distinct gates. This document does not approve any specific implementation or numeric balance.

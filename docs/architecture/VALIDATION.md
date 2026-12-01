# Validation and balance protocol v0.1

Status: proposed acceptance tests. Nothing in this document is a completed test or measured result.

## 1. Determinism / unit tests

| ID | Input / scenario | Expected |
|---|---|---|
| S01 | Enumerate each of 8 lines in fixture boards | correct line IDs, no extra matches |
| S02 | All 9 same, overlapping rows/diagonals | all 8 lines once; no special jackpot |
| S03 | No match, repeated hero off-line | zero summons (unless explicit pity) |
| S04 | Uniform fixed seed, same commands | same board, events, canonical state digest |
| S05 | locked/unowned hero or duplicate roster ID | reject with no debit/RNG change |
| S06 | zero energy, paused, terminal, capacity full | reject with reason; no side effects |
| S07 | two misses, third raw miss; threshold 2 | correction guarantees >=1 line; reset streak, UI flag |
| S08 | all 8 lines with 6 active cap and enough queue | each match accounted once; FIFO; no silent loss |
| S09 | 2 rapid taps / retry same command | at most one accepted mutation per ID |
| C01 | melee/ranged attacks on fixed tick | HP/cooldowns consistent, no negative HP |
| C02 | simultaneous deaths, target ties, enemy leak | stable tie-break and base damage once |
| C03 | wave spawn exhausted, last enemy dies | exactly one WaveSettled and reward |
| C04 | final enemy and base die same tick | selected terminal precedence; no false victory |
| C05 | zero-energy no-unit start | timer restores energy while active; no deadlock |
| C06 | full queue no combat progress | timeout or abandon; no indefinite running |
| E01 | unlock/upgrade insufficient currency | no mutation |
| E02 | unlock new hero during/after run | no silent change to frozen pool |
| E03 | battle death/temporary upgrade | permanent hero ownership and levels unchanged |
| E04 | duplicate reward, restart result screen | Credits granted exactly once |
| P01 | save/load during spin reveal | same paid spin outcome and queue, no reroll |
| P02 | interrupted save, malformed file, old schema | backup/recovery or actionable error; no silent reset |
| P03 | background/resume, stale queued commands | paused clock, valid committed revision restored |
| P04 | content version changed | compatible snapshot/migration or safe explicit exit |
| A01 | manifest references saved/, invalid paths, missing files | release validation fails |
| A02 | malformed sprite dimensions/pivots | validation fails with asset ID |

Tests should run headlessly from a clean checkout with one documented command and nonzero exit on failure. If Godot chosen, use a small typed GDScript test runner via godot --headless --path game --script res://tests/run_tests.gd (proposed entrypoint, create in implementation). No test plugin dependency unless concrete need. Unit tests isolate pure domain; integration tests exercise real save roundtrip, queue, wave transitions; device QA separate. Commit fixture seeds and expected outputs; failure log includes seed, ruleset ID, command stream and state digest. Never update golden fixtures without explaining why.

## 2. Probability verification

Enumerate uniform N=3,4,5,6 (N^9 boards; N=6 ~10.1M) when feasible; for each count zero/one/multi lines and per-hero totals. Mathematical E=8/N² for independent uniform baseline; weighted E=8×sum(p_i³), no wildcards. Lines share cells so do not assume independent. Weighted/random modes use seeded Monte Carlo at least 100k spins per configuration initially, report sample size and uncertainty; repeat independently. Pity makes consecutive outcomes dependent; simulate runs, not IID pooled draws. Compare deterministic fixed seeds for variants; distinguish RNG seed and actual corrected result. Earlier research numbers not validated by this document.

## 3. Balance experiments

Use same stage, hero levels and seed list; define simple agent policies (spin whenever legal, save until low army count, choose balanced vs damage-heavy roster). Record win rate, distribution of spins/lines, miss-streak quantiles, time to first summon, idle wait, blocked capacity time, queue expiry, damage/role contribution, wave duration, earned/spent Credits, time to first upgrade, terminal reason. Compare baseline no pity versus explicit threshold; fixed 3 versus 4–6 symbols; continuous combat versus prepare-then-battle only if core loop works. Assess whether adding a hero gives choices without involuntarily lowering summon rate. No claim that a given rate is optimal until playtests. Make balancing changes as data-only ruleset versions. Avoid optimizing for compulsive sessions.

Acceptance hard gates: zero invalid summon/negative balance/duplicate payout/lost ownership in tested scenarios, no nonterminal softlock, deterministic fixtures match, corrupted saves recover or fail visibly. Statistical and UX targets provisional; collect initial distributions before setting final thresholds.

## 4. Device and usability QA

Check 360×800 and 390×844 logical sizes, safe areas, large text/contrast, one-handed tap, button state/reason, scroll collection, app background during spin, interruption and storage failure. Check portrait asset readability at 24/32/48 px; no baked numbers/text; hitboxes unaffected by sprites. Target 30 FPS fallback and 60 FPS profile, measure frame-time p95, peak memory, load time and battery over representative session on at least one real Android device. No device performance claims without device/OS/build/measurement. Test reduced-motion and muted sound; skipping animation does not affect game result. Store results in tests/reports/ with commit SHA and device info.

## 5. Delivery checklist

For each milestone: list changed files, actual tests and exit codes, manual checks performed, known gaps, seed/ruleset versions, commit SHA. Report skipped/failed tests separately. Keep unapproved implementation candidates under saved/ (not imported); only move to production after approval. Release build must never include saved/ or test fixtures.

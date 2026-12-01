# Pocket Beasts M1 — deterministic slot reference v0.1

Status: unapproved candidate; isolated from production. 2026-12-01. Based on docs/architecture/DOMAIN-CONTRACTS.md and IMPLEMENTATION-PLAN.md.

M0: remote main inspected at e77d580; no game source/PNG files in that snapshot. Godot not installed in the current container; engine/SDK and actual target device remain unconfirmed. Node 22.16.0 detected. JS ESM is an engine-neutral reference, not a decision to change the game engine. No external dependencies.

Run from repository root: `node saved/experiments/core-v01/test.mjs`. The functions used in that runner were executed in the current JS tool runtime before commit; Node CLI execution of the committed files has not yet been verified. See results.json for actual observations.

Implements validated minimal hero identity catalog, frozen sorted owned roster of 3–6 (default 3), versioned xorshift32 nonzero RNG with rejection sampling, weighted draws, row-major 3×3, 8 ordered paylines, overlapping lines, one request per line, explicit optional pity after two misses. State and outputs are pure/immutable. Save-compatible RNG state is serializable. Seed must be uint32 nonzero; not cryptographic. Probabilities assume uniform independent ideal draws, not Slotbound or a claim of exact independence in finite PRNG output.

Actual check groups: S01–S05 and S07 at kernel boundary, plus RNG, immutability, weighted sampling and exact N=3 enumeration. S04 tests deterministic outputs/state, not controller event stream; S05 does not yet test debit because M2 owns economy. S07 deterministic fixture seed 24. 29/29 checks passed in JS runtime; independent exact enumeration N=3–6 matched expectation 8/N². No combat, queue, command deduplication, energy, persistence, Godot port, UI or export. S06/S08/S09/C/E/P/A are not claimed passed. Catalog covers identity/role/level-cap only, full combat data in M2. All balance provisional. No changes to game/ or assets/.

Next: M2 after review, using these fixtures as reference. Keep candidate in saved/ until explicit promotion; do not load from production.

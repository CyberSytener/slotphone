# M3 — progression and persistence candidate v0.1

Status: unapproved isolated experiment. M1/M2 files unchanged; exact fetched sources executed. 19/19 progression tests passed in JS tool runtime. Memory storage fault injection is not real process crash testing. Node 22.16.0 Linux filesystem adapter separately exercised in a real temporary directory (8 assertions passed). Direct GitHub access from local container failed DNS; assembled CLI suite and disk-integration-test.mjs not executed locally. Godot not installed.

Run from repository root:
```sh
node saved/experiments/core-v01/test.mjs
node saved/experiments/core-v01/combat-test.mjs
node saved/experiments/core-v01/progression-test.mjs
node saved/experiments/core-v01/node-storage-test.mjs
node saved/experiments/core-v01/disk-integration-test.mjs
```

Implemented owned inventory, explicit roster, purchase/upgrade cost table, level-specific combat stats, stage gates by ownership/power/clear, monotonic run IDs, one persistent wallet mirrored by M2, wave and first-clear reward settlement, duplicate/stale command rejection, terminal acknowledgment, JSON checksum, versioned envelope, verified single-writer save, backup and explicit rollback confirmation, storage failure requiring reload, persisted pause on reopen via pauseOnOpen(). The adapter writes temporary file, fsyncs, renames and fsyncs directory on non-Windows. Application must call pauseOnOpen before accepting input on restoration; it is not automatic in the bare constructor. No offline progression. First victory fixture grants 175 (150 wave reward + 25 first clear); second adds 150, not another first bonus.

Provisional decisions: three starter heroes, unlock Fox after Grove for 100, other prices and gates invented for test, power=sum of owned levels, second stage needs fox + total power 5 + Grove clear. Level table uses integer rounded linear +8% base stats per level (not approved exponential curve), predefined cost table. Six heroes but only melee/range behavior implemented. No permanent destruction of owned heroes. Persist every accepted tick for this correctness experiment; not suitable for production I/O without checkpoint optimization. Commands journal unbounded within this experiment. FNV64 checksum detects accidental corruption, not tampering; local saves not secure against cheating. Backup recovery can lose last committed revision (explicit warning), so exactly-once holds for intact committed save, not restoration of an older backup. One writer only, no interprocess locking; recovery confirmation required, no automatic rollback. Content/schema mismatch fails visibly with instruction to restore compatible version or migrate; migration/safe abandon across versions NOT implemented (P04 partial). Filesystem adapter tested on Linux, not Android/Windows or actual power interruption. Integrated disk test authored but not run; real process termination, device pause integration and Godot port remain pending.

Next: test assembled CLI suite in a real checkout, approve engine and promotion, then M4 portrait UI. A browser preview candidate can be built under saved/ independently, not production. No approved assets or game/ changes.

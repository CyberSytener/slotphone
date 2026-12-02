# Class slots experiment v0.1
Six class symbols; six orthogonal paylines by default, optional diagonals. Independent slot skills, provisional charges and optional explicit pity (off by default). One settlement per current spin; revision guard requires caller to own a single authoritative state and atomically persist it with rewards; stale snapshots cannot be trusted. Not integrated into combat/UI. No paid spins, paid retries or purchase-conditioned odds.
Run: node saved/experiments/core-v01/class-slots-test.mjs
Actual check report (same function bodies executed in JS tool runtime; Node CLI not run):
```json
{
  "checks": [
    {
      "name": "classes",
      "pass": true
    },
    {
      "name": "six vs eight lines",
      "pass": true
    },
    {
      "name": "diagonal excluded",
      "pass": true
    },
    {
      "name": "replay",
      "pass": true
    },
    {
      "name": "invalid seed/rules",
      "pass": true
    },
    {
      "name": "budget and pending",
      "pass": true
    },
    {
      "name": "swap 0",
      "pass": true
    },
    {
      "name": "swap 1",
      "pass": true
    },
    {
      "name": "swap 2",
      "pass": true
    },
    {
      "name": "swap 3",
      "pass": true
    },
    {
      "name": "swap 5",
      "pass": true
    },
    {
      "name": "swap 6",
      "pass": true
    },
    {
      "name": "swap 7",
      "pass": true
    },
    {
      "name": "swap 8",
      "pass": true
    },
    {
      "name": "illegal swap no mutation",
      "pass": true
    },
    {
      "name": "reroll deterministic",
      "pass": true
    },
    {
      "name": "rotate",
      "pass": true
    },
    {
      "name": "lock preserved next spin",
      "pass": true
    },
    {
      "name": "settle once on current state",
      "pass": true
    },
    {
      "name": "reload pending",
      "pass": true
    },
    {
      "name": "no charge",
      "pass": true
    },
    {
      "name": "pity",
      "pass": true
    }
  ],
  "passed": 22,
  "n": 50000,
  "hits6": 7863,
  "hits8": 10262,
  "swapHits": 15563,
  "lines6": 8422,
  "seed": 20261202,
  "notes": "Uniform draws, no pity, one hypothetical optimal swap per failed board, not a charge-limited playthrough. Tested exact function bodies in JS runtime; Node CLI and combat integration not run."
}
```
Class-to-owned-hero mapping, account unlocks, persistent economy and manual placement are follow-up work. Existing slot kernel unchanged.

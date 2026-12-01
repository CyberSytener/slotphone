# Economy — hypotheses, not approved balance

Separate earned persistent Credits from run-local Energy. Credits unlock and upgrade owned heroes; Energy funds deployment spins. Never sell random combat spins for real money in the prototype.

Research starting parameters (subject to simulation and playtest):
- Active roster 6, board 3×3, 8 lines.
- 1 Energy/spin; cap 5; start 3; normal kill +0.10–0.20, elite +0.75, wave clear +1.
- If no Energy, a recovery mechanism must allow further play; research proposes +1 after five seconds. Test first-spawn safety separately.
- Wave reward 50 Credits, boss reward 300; cost(level)=round(100 × 1.18^(level−1)); power hypothesis = base × 1.08^(level−1).
- Run-local duplicates may merge; permanent level and run merge level must not be conflated.
- Direct unlocks/milestones before considering random acquisition. Unlocking extra heroes must not weaken a fixed active roster.

Uniform independent symbol model: for N symbols a line matches with probability 1/N², expected lines per 3×3 spin = 8/N². Actual probability of at least one win needs independent simulation or exact enumeration because lines overlap. Reported research estimates and curve examples are not independently reproduced here. Test weighted reels and manipulation separately; disclose actual rules accurately.

Measure spins/run, miss streak, time to first spawn, input cadence, merges, wave failures, resource flow and upgrade distribution. Tune on evidence, not arbitrary retention targets.

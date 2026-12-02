# Pocket Beasts — Class slots and Slot Skills v0.1
2026-12-02. Discussion record and prototype proposal. Not a production change.

## Owner direction
- Six unit classes: warrior, archer, cavalry, mage, spearman (anti-cavalry), healer.
- Nine class symbols on a 3×3 board. Three identical symbols along a horizontal or vertical line grant the corresponding unit; multiple lines may grant multiple units.
- Classes have persistent progression. Earned battle resources, optional rewarded ads and direct purchases of specified progression resources are proposed acquisition channels; prices and real-money implementation are not approved.
- Slot Skills are a separate account-progression mechanic operating on the slot board, not on combat stats. The owner proposed swapping a symbol with the center (or another permitted cell) to complete a line, particularly after an unsuccessful spin.

## Proposed first experiment
- Reuse existing seeded slot kernel in saved/experiments/core-v01/; test class symbol IDs separately from individual animal hero IDs. Do not overwrite the existing hero roster or combat rules.
- Compare six horizontal/vertical lines against the existing eight-line baseline (two diagonals). Diagonals are not newly confirmed.
- Each matching line awards one class summon, including overlaps as a candidate rule; map class to eligible owned hero before deployment. Manual placement remains a separate experiment.
- Spin -> reveal -> optional Slot Skill -> confirm -> settle once -> place units. Raw board and edited board stay distinguishable; no rewards on the raw board before settlement.
- Center Swap: choose one noncentral cell and exchange it with center. Initially test on boards without a match; later compare use on all boards.
- Other candidates (not approved): reroll a selected cell once, rotate a selected row by one cell, swap two adjacent cells. All edits explicit; no automatic chain payouts.
- Separate account unlocks/loadout, skill charges and class level records. Initially test one free charge per battle as a provisional fixture, not a final balance value. No paid randomized spins or paid retries in initial design. 
- Deterministic seeded RNG; edits that do not reroll consume no RNG. Preserve symbol multiset for swaps/rotation. Invalid actions do not consume charges. Save board, charge and settlement state to prevent duplicate payout or retry rerolls.

## Validation
- Enumerate six-class raw boards and measure 6-line versus 8-line match rate; compare attainable matches after a legal swap and after player-selected edit.
- Test all 8 possible center swaps; invalid cell, exhausted charge, already settled spin, overlap, no match after edit, reload mid-choice and exactly-once payout.
- Evaluate how player choice improves useful summons and tactical variety without conflating this with purchased progression. Keep skill availability independent of purchase propensity.
- No balance, code, visual assets or production migration claimed by this note. Existing AGENTS.md and GDD remain binding pending explicit promotion.

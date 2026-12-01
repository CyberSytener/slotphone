# Roadmap — Pocket Beasts (proposed)

Pocket Beasts is the selected creative direction. See [Mini-GDD v0.2](GAME-DESIGN.md) for the first content slice. Next visual milestone: compact magical altar, thumb-accessible summon control, role icons and collection cards. Prepare candidates in saved/; UI experiments can run alongside the core prototype.

1. **Core prototype:** generic unit and enemy, one spin control, seeded RNG, matching lines, spawn event, automatic attack and wave completion. Validate the input-to-battle feedback before adding content.
2. **Collection prototype:** owned hero IDs, active roster validation, persistent levels, earned credits, save/load, deterministic duplicate resolution.
3. **Combat slice:** distinct roles, Whispering Grove stage and Giant Mushroom Lord boss, readable portrait UX, energy regeneration, loss and recovery. Playtest input cadence and unsuccessful spins.
4. **Content pipeline:** approved animal hero portraits, matching slot icons, battlefield sprites, animation metadata, original backgrounds and VFX. Review candidates in saved/ before promotion.
5. **Mobile QA:** touch, safe areas, reduced motion, optional haptics, 30/60 FPS profiles, battery and performance tests on real devices.
6. **Expansion:** consider Nudge, skills, formations, synergies and new chapters only after core validation.

Acceptance before expansion: no invalid hero summons, negative currency, duplicate payouts, deadlock or lost persistent progress; readable UI on narrow phones; seeded tests reproducible. Engine choice and milestones remain subject to approval.

## Technical plan (proposed)
See [ARCHITECTURE.md](ARCHITECTURE.md), [domain contracts](architecture/DOMAIN-CONTRACTS.md), [validation protocol](architecture/VALIDATION.md), and [implementation plan](architecture/IMPLEMENTATION-PLAN.md). Begin with M0 engine selection and M1 headless slot kernel, not full production UI. This is a proposed refinement; no code or tests have yet been implemented by this documentation change.

# Agent instructions — Slotphone

## Source of truth
- Read README.md, docs/GAME-DESIGN.md and docs/ART-DIRECTION.md before implementation.
- Before architecture or implementation work, read docs/ARCHITECTURE.md and linked contracts/validation/implementation plan. These are proposals, not automatic approval of engine, balance or candidate code.
- Pocket Beasts is the active theme; older robot-maid concepts and alternative themes are historical references.
- User-approved decisions are binding; research and design hypotheses are not.
- Do not silently turn a proposed balance value or feature into an approved requirement.
- Do not modify unrelated systems or add dependencies without a concrete reason.
- Prefer small, reversible changes, deterministic tests, data-driven definitions and mobile-first UI.

## Approval workflow
- All unapproved files, drafts, generated art, mockups and experimental implementations go into saved/ by default.
- Never load, import, package, or reference saved/ from production gameplay or release builds. Keep it outside the runtime asset root.
- Include provenance, intended use, version and known defects with candidate assets. No copied third-party game assets without permission.
- Promotion requires explicit user approval. Move the approved version to docs/, assets/, game/ or tests/ as appropriate; record the approval in the relevant document or commit message. Do not treat silence or a successful test as approval.
- Research under docs/research/ is reference material only. Its recommendations remain proposals until approved. If a new report is unreviewed, keep it under saved/ first, unless the user specifically asks to store research in docs/research/.
- Do not overwrite approved files with unapproved candidates. Preserve history through Git.
- Never commit credentials, private keys, private datasets or unlicensed assets. This repository is currently public.

## Gameplay constraints
- Portrait mobile game: tap/spin deploys owned animal heroes; deployed units attack automatically.
- Only owned heroes are eligible for normal summons. Persistent upgrades use earned in-game currency. Unlocking new heroes or reaching power milestones opens new content.
- Distinguish persistent player state from temporary combat state.
- No cash wagering or paid randomized spins in the initial design.
- Board size, paylines, roster size, wave count, duplicate policy and all balancing values are provisional until validated and approved.
- Keep RNG injectable/seeded in tests; validate inventory eligibility, resource conservation, duplicate handling, wave transitions and save/load.

## Delivery
- For implementation changes, report tests run, failures, limitations and commit references.
- For art, preserve transparency and frame geometry; supply metadata and previews where applicable.
- Do not claim implementation or validation without evidence.

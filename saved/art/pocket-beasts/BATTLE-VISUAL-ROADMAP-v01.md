# Pocket Beasts — Battle visuals & asset production queue v0.1
Date: 2026-12-02. Candidate work plan requested by owner; not approval of individual assets. Scope: a polished, readable portrait mobile battle in Whispering Grove. Work in saved/ and the work/phone-first-development branch; production promotion requires explicit approval under AGENTS.md.

## References and current baseline
- [Approved theme / proposed art direction](../../../docs/ART-DIRECTION.md)
- [Existing art backlog](../../experiments/core-v01/ART-BACKLOG.md)
- [Existing asset contract](../../experiments/core-v01/asset-contract.json)
- [Class Skills candidate](../../experiments/core-v01/CLASS-SKILLS-PREVIEW-README.md)
- [Current playable candidate](../../experiments/core-v01/preview-class-skills-v1.html)
- [Phone-first workflow](../../phone-first-workflow-v01.md)

Do not regenerate the entire UI or existing character designs without need. The old M5 dimensions remain binding for that experiment: portrait 256x320, hero reel 128x128, battle still 256x256, card frames 320x480. Current class preview has text glyph placeholders and temporary class-to-hero mappings. Six classes (warrior, archer, cavalry, mage, spearman, healer) are confirmed direction; final character assignment, class combat behavior, placement, and class progression are not implemented/approved in full. Existing grove SVGs are placeholders; inspect actual available PNGs and approved references before drawing replacements. A generated concept sheet is not an integrated asset.

## Visual target
Cute, original animal adventurers; warm forest fantasy; bold, readable silhouettes and oversized monsters. A calm battlefield backdrop, saturated effects confined to the action, clear contrast between friendly and enemy attacks, a tactile rune puzzle rather than casino imagery. No reels, casino motifs, monetary jackpots or misleading advertising. Keep combat and puzzle information visible. Prioritize a readable first 15 seconds, not constant flashes; provide reduced motion and avoid rapid repeated flashes. Art must communicate the mechanic, not substitute for it.

## Ordered production queue
Status vocabulary: TODO, CANDIDATE, QA_FAIL, REVIEW, APPROVED, INTEGRATED. Every row starts TODO for this new pass, not a claim that prior art does not exist. Start with B00 and B01; work in order unless blocked and record why. Generate one small batch at a time; save alternatives separately; reuse approved art first.

| ID | Priority | Asset group | Deliverables / scope | Status |
|---|---|---|---|---|
| B00 | P0 | Battle composition & reference lock | Inspect previous PNG candidates and M5 references; one portrait 360x800 layout proof showing arena, oversized boss, rune board, skill buttons and readable HUD. Concept only, no baked production UI. | TODO |
| B01 | P0 | Summon burst | One isolated 8-frame magic summon effect: ground ring, upward light, particles, fade; no hero, no background; separate optional ring and burst layers if needed. | TODO |
| B02 | P0 | Match feedback | Separate 6-frame rune-line pulse and 6-frame cell highlight; no text, no coins; scalable horizontal/vertical geometry; final state readable without animation. | TODO |
| B03 | P0 | Basic combat VFX | Sword slash, arrow projectile, arrow hit, magic bolt, magic impact, generic hit spark; separate atlas per effect. | TODO |
| B04 | P0 | Giant Mushroom Lord | Original boss reference and 256x256 or 512x512 master candidate; idle, wind-up, slam, recovery, defeat. Ground danger marker and impact separate. | TODO |
| B05 | P0 | Boss effects | 8-frame slam shockwave; warning decal with code-controlled size and duration; dust burst and defeat puff. No baked hitbox or damage number. | TODO |
| B06 | P0 | First hero trio | Preserve approved capybara paladin, turtle guardian and duck mage designs; static 256x256 battle sprite first, then idle, move, attack, hurt, defeat. Use approved references before generation. | TODO |
| B07 | P0 | First enemy trio | Mushroom, thorn slime, spriggan; distinct silhouettes, static frame then idle, move, attack, hurt and defeat. | TODO |
| B08 | P0 | Grove environment | Separate far forest, midground, clean battle floor, foreground props and map cover; preserve playable negative space. | TODO |
| B09 | P0 | Rune / skill UI | Audit existing icon sheets; extract six readable class runes and three skill icons (center swap, row shift, lock); cell default/selected/matched/locked, confirm/update controls. Reuse prior candidates where suitable. | TODO |
| B10 | P1 | Remaining heroes / role variants | Fox, owl, hamster; confirm role assignments before class-specific animations. Retain portraits and previous designs. | TODO |
| B11 | P1 | Class-specific VFX | Cavalry dash trail, spear thrust, healing pulse; integrate only once matching combat behavior exists; no fake effects. | TODO |
| B12 | P1 | Result and progression feedback | Victory emblem, defeat treatment, upgrade glow, collection unlock; separate from runtime labels. | TODO |
| B13 | P1 | Full battle polish | Compose approved assets, verify event timing, scaling, z-order and readability at 360x800 / 390x844; capture real gameplay for future advertising. | TODO |

## Technical defaults for new candidates (provisional, verify before approval)
- Source PNG RGBA; transparent for characters, icons, effects. No opaque checkerboard, watermark, labels, borders or baked stats. Background layers are the exception. No cropped silhouettes.
- Sprite master frame 256x256 for heroes/enemies; boss 512x512 if needed for clarity. FX frames 256x256, ground anchor at (128, 192) for summon VFX by default; consistent across frames. Existing M5 sizes unchanged. Frame origin top-left, pixel coordinates; actual anchor documented after inspection.
- Prefer independent assets and atlases, not presentation collages. Use equal-sized cells, fixed frame order, no gutters unless declared. Candidate 8 frames in 4x2 sheet (1024x512) for summon; other animations typically 4-8 frames, 8-12 FPS, non-looping attacks and effects, looping idle/move. Timing is provisional and runtime animation duration must not control combat outcomes.
- Facing right for allies, left for foes; mirrored frames only if visually valid. Keep baseline/pivot, costume, proportions and palette consistent. Draw VFX on separate layers, hitboxes and gameplay state stay in code.
- Review with static contact sheet and actual GIF animation preview when applicable. Validate image dimensions, alpha (including corners and edge halos), frame counts, anchor consistency, clipping, character identity, readability at 24/32/48 logical px for icons and actual battlefield scale. No claims of perfect alpha or geometry until measured.
- PNG/atlas and JSON metadata use stable IDs. Record version, file paths, frame size/count/order, FPS, loop, anchor, source/provenance, checksum when available, and known defects. Use relative paths, no absolute local paths.
- Store each candidate under saved/art/pocket-beasts/battle-visuals/<id>/<version>/; do not import from production. Proposed naming e.g. vfx_summon_burst_atlas.png, vfx_summon_burst.json, vfx_summon_burst_preview.gif. Store review concept separately. Never overwrite accepted candidates; mark rejected alternatives and why.

## Review loop
1. Read queue and reference files; identify next TODO. Check actual prior candidates and current engine event contract.
2. Generate raw source, inspect visual coherence, prepare exact runtime geometry/alpha, export metadata and previews. Do not claim raw image generation is production-ready.
3. Save candidate (including alternatives if accessible), commit and report paths, QA checks and defects. If binary upload is unavailable, report clearly and provide actual export separately; do not fabricate a commit.
4. Owner approves/rejects visual batch. Update row status and link candidate/commit. Promote only approved files via current project rules.
5. Integrate against existing events (BoardRevealed, BoardEdited, SpinResolved, SummonApplied, AttackResolved, BossStompWarning, BossStomp, UnitDied). Event drives presentation; missing class-specific events remain future work. Run regression and device/preview QA before marking INTEGRATED.

## Initial acceptance and playtest
One coherent level, easy to understand with no tutorial text wall: update runes -> optional highlighted move -> confirm -> visible summons -> readable combat. Preserve access to the existing prototype. Assess first-action comprehension, time to first summon, recognizable unit roles, readability of boss warning, optional skills use, replay intent. Test effects on real Android later; no measured FPS or retention claims yet. No new mechanics or economy decisions are implied by this art plan.

## Progress log
- 2026-12-02: roadmap drafted against existing art backlog and current class-skills preview. No new art generated or QA claimed in this commit.
- Next: B00 reference lock / layout, then B01 summon effect.

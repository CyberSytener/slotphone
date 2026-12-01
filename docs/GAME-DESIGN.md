# Slotphone — Game Design v0.1
Status: direction agreed; implementation details proposed.

## Agreed direction
A portrait mobile clicker/autobattler about collectible anime robot maids. Instead of direct damage from tapping, pressing the slot control summons heroes from the player's own inventory onto the battlefield. They fight automatically. Earn internal currency, unlock and permanently upgrade characters, and open new areas through character ownership or power milestones. A more attractive, characterful location panel replaces a generic sector label.

Core loop: select owned heroes → spin → spawn → fight → earn → upgrade/unlock → access new content.

## Proposed prototype (not final)
- 3×3 board; eight matching-three lines; one deployment event per winning line.
- Active roster of up to six owned heroes, selected before battle, to prevent collection growth diluting the reel pool.
- Continuous automatic combat while the player spins; no manual movement.
- Separate permanent hero level and run-local merge level; experiment with duplicate deployment vs automatic merge.
- Energy for spins, earned credits for upgrades and direct unlocks. No paid random spins.
- One stage, ten waves, one boss; start with placeholders, then distinct roles.
- Role-aware placement and readable field capacity; determine exact numbers through tests.
- A secondary manipulation control such as Nudge is an experiment, not a requirement.

## Screens
Battle: location artwork, wave/base status, battlefield, hero portraits on reels, large thumb-accessible spin button. Collection: owned/unlocked heroes, roles, levels, upgrade cost, active roster selection. Map: named districts, unlock requirements and chapter progress.

## Open decisions
Engine, combat pacing, exact paylines, hit rate, persistent power curve, merge policy, roster size, art style specifics and final monetization. See research for candidates; no trial heroes in the normal pool unless explicitly approved.

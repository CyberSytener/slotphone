# Slotbound Mechanics Research and Mobile Adaptation Proposal

**Date:** 2026-12-01. **Status:** research reference, not approved specification.  
Markdown adaptation of the completed Deep Research report. The original findings, proposed systems, numerical tables, risks and source links are preserved in a condensed repository edition. Chat-specific citation markers are replaced with links. The research session reported a Monte Carlo simulation; neither its code nor raw outputs were supplied, so the figures must be independently verified. No independent source re-audit has been performed during this import.

## Executive summary

Slotbound's central design idea is that a 3×3 slot machine is the army-production system itself rather than a reward screen layered on top of combat. Matching symbols on a line summons a unit, and combat resolves automatically. Strategic decisions arise from when to spin or save Gold, board manipulation, unit absorption, items, Cores, imprints, factions and promotion paths. The developer describes the experience as converting luck into strategy. [Official Steam page][steam], [developer interview][interview].

The mobile adaptation should preserve three immediately legible verbs: **SPIN → SPAWN → FIGHT**. A large slot-machine control activates a roll; a winning line spawns a hero; combat proceeds automatically. All normal heroes that can appear must be owned by the player. Persistent inventory progression thereby becomes directly visible during combat.

The key proposed adaptation is an Active Roster between the inventory and the slot machine. A growing collection must not dilute the probability of useful matches. Equip a fixed-size selection of owned heroes per run; only equipped heroes become slot symbols.

Research recommends 8 unlockable heroes, 6 equipped, 3×3 board, automatic combat, run-local duplicate merging, persistent levels bought with earned currency, 10-wave runs, one boss and one stage. Equipment, factions, random character acquisition, PvP, offline rewards, battle passes and premium currencies should wait until the core loop is validated.

Slotbound already includes significantly more interacting systems: absorption, promotion, items, Cores, permanent progression, six stages, difficulties, Fate Stones, imprints, traits, factions and late-game modes. Official updates show ongoing tuning of balance, progression, quest design, UI and performance. [Official patch notes][patches], [Cores][cores].

The slot in Slotphone is a combat input, not monetization. Use naturally recharging or earned resources rather than selling random spins. Paid randomized virtual rewards have disclosure requirements on Apple and Google stores; simulated gambling may affect age ratings. [Apple review][apple-review], [Google payments][google-pay], [Apple ratings][ratings].

## 1. Slotbound mechanics

### 1.1 Slot machine and spawning

Community documentation describes a 3×3 grid with eight lines (three rows, three columns and two diagonals). Three identical symbols on a line summon one unit of the corresponding class; multiple winning lines can resolve separately. Six standard classes: Warrior, Archer, Spearman, Mage, Cavalry and Duelist. The centre participates in four lines, corners in three and edge centres in two. [Board guide][board], [machine guide][machine]. The official store confirms slot summoning and automatic battles. [Steam][steam], [demo][demo].

The important distinction from abstract damage or stat boosts is a persistent battlefield object. A successful spin supplies immediate feedback, changes the battlefield visibly and creates a future strategic resource that may be positioned, absorbed, promoted or used in synergies.

### 1.2 Spin cost and pressure

Community guides report a six-spin-per-wave ladder: 100, 150, 200, 250, 300, 350 Gold; costs reset each wave while Gold carries over. These are community observations, not immutable official design rules. [Spin economy][spin], [alternate guide][spin-alt].

An escalating price introduces a stop-or-continue decision: is another chance at a unit worth more than saving Gold? For a mobile clicker, research recommends cheaper early interactions and less friction than replicating the exact six-spin ladder.

### 1.3 Board manipulation

Nudge moves a reel one position. Blast removes a repeated symbol type and lets the board resolve. Cores alter machine behaviour; the developer reworked the Core system to make run changes more tangible. [HUD guide][hud], [Cores][cores], [patches][patches].

Player agency after a roll is a defining part of the design: randomness supplies an opportunity, the player determines its use.

| Candidate mechanic | Effect | Research recommendation |
|---|---|---|
| Spin | Reroll nine slots | Required |
| Hold | Lock one reel for next spin | Candidate |
| Nudge | Move a reel one position | Preferred first manipulation |
| Single-cell reroll | Replace one tile | Later |
| Wild | Match any hero | Later |
| Board bomb | Clear selected symbols | Later |
| Reel weighting | Change hero likelihood | Later |

Use at most one manipulation mechanic in the initial test, preferably Nudge. Exact rules need approval.

### 1.4 Unit growth

Slotbound lets units absorb others; consumed units disappear while the recipient gains Absorb levels and may inherit or improve imprints. Community sources report promotion around Absorb level 5 and progression into a final three-star form. Official material confirms absorption/promotion generally. [Absorb guide][absorb], [imprints][imprints], [Steam][steam].

For Slotphone, simplify: duplicate summon grants run-local Merge XP, optionally offering deploy-versus-merge later. Avoid mandatory drag-and-drop on small screens. If the battlefield has limited capacity, automatic merging is a candidate.

### 1.5 Combat resolution and agency

Slotbound separates preparation from automatic combat. Official patch notes include changes to targeting, attack speed, crowd control and high-speed combat. [Steam][steam], [patches][patches].

Slotphone should test continuous automatic combat while the player spins, rather than copying the preparation phase exactly. Do not add direct movement controls initially. Candidate decisions: when to spin, whom to upgrade, duplicate handling, board manipulation, and resource allocation.

Principle: RNG decides what opportunity appears; player decisions define its consequence. A simple spin → hero → damage loop risks being passive; spawn/merge decisions, battlefield consequences and resource decisions can add depth.

### 1.6 Proposed loop

```mermaid
flowchart TD
    A[Start run] --> B[Load owned active roster]
    B --> C[Enemy wave begins]
    C --> D[Spin 3x3 machine]
    D --> E{Winning line?}
    E -- No --> F[Save or manipulate board]
    F --> D
    E -- Yes --> G[Summon matching hero]
    G --> H{Already deployed?}
    H -- No --> I[Place hero]
    H -- Yes --> J[Merge or deploy copy]
    I --> K[Automatic combat]
    J --> K
    K --> L{Wave cleared?}
    L -- No --> D
    L -- Yes --> M[Grant resources]
    M --> N{Run complete?}
    N -- No --> C
    N -- Yes --> O[Grant persistent currency]
    O --> P[Upgrade inventory heroes]
    P --> A
```

## 2. Inventory-driven mobile adaptation

### 2.1 Inventory and roster

If all owned heroes become reel symbols, unlocking more heroes reduces match frequency. Permanent inventory and current slot pool must be separate.

| Layer | Candidate size | Persistence |
|---|---:|---|
| Full inventory | 8–100+ heroes | Permanent |
| Active roster | 6 | Loadout |
| Battlefield | 3–8 units | Run-local |
| Slot pool | Exactly equipped heroes | Run-local |

```mermaid
erDiagram
    PLAYER ||--|| INVENTORY : owns
    INVENTORY ||--o{ HERO : contains
    PLAYER ||--|| ACTIVE_ROSTER : configures
    ACTIVE_ROSTER }o--o{ HERO : equips
    ACTIVE_ROSTER ||--|| SLOT_MACHINE : defines_symbols
    SLOT_MACHINE ||--o{ SPAWN_EVENT : creates
    SPAWN_EVENT }o--|| HERO : references
    HERO ||--o{ HERO_UPGRADE : has
    PLAYER ||--|| CURRENCY_WALLET : owns
    CURRENCY_WALLET ||--o{ HERO_UPGRADE : purchases
    HERO ||--o{ RUN_UNIT : instantiates
    RUN_UNIT ||--o{ MERGE_LEVEL : gains
```

### 2.2 Probability model

Under an independent uniform cell model with N symbols, probability a particular line matches is 1/N²; expected winning lines per spin is 8/N². The report stated that a 300,000-spin Monte Carlo simulation estimated probability of at least one line as follows. These are NOT actual Slotbound odds and the simulation is not independently reproduced.

| Symbols | Reported chance ≥1 line | Expected lines/spin |
|---:|---:|---:|
| 4 | ~41.0% | 0.500 |
| 5 | ~28.0% | 0.320 |
| 6 | ~20.4% | 0.222 |
| 7 | ~15.3% | 0.163 |
| 8 | ~11.8% | 0.125 |

Six symbols give roughly one success per five spins before modifiers. Report suggests effective hit rate 25–35% through manipulation or other modifiers. Independently verify probability and miss distributions, including overlaps and weighted outcomes, before tuning.

### 2.3 Interaction timing

The slot should feel like a clicker, not an unskippable cutscene.

| Event | Proposed duration |
|---|---:|
| Tap response | <50 ms |
| Reel motion | 300–550 ms |
| Win confirmation | 150–250 ms |
| Hero spawn | 250–400 ms |
| Normal cycle | ~0.7–1.1 s |
| Fast mode | ~0.25–0.4 s |

First summon can have a longer presentation, subsequent spins should remain fast. Apple recommends brief purposeful motion, optional haptics and reduced-motion alternatives. [Motion][motion], [Haptics][haptics], [Reduced Motion][reduced].

### 2.4 Placement

| Model | Advantage | Problem |
|---|---|---|
| Automatic | Fast | Less agency |
| Fixed hero lanes | Readable roles | Restrictive |
| Drag placement | Tactical | Slows input |

Recommended initial rule: role-aware auto-placement; tanks front, melee front/mid, ranged rear, supports rear/centre. If capacity is full, duplicates can become Merge XP; policy for new heroes at capacity remains to be designed. Formation presets later.

### 2.5 Permanent vs temporary upgrades

Persistent hero levels are purchased outside runs, affect base HP, attack and skill parameters, and represent investment in ownership. Run merge levels are earned through duplicate summons, affect temporary stats or abilities and represent session adaptation. Differentiate their benefits rather than making both identical.

| Duplicate policy | Tradeoff | Recommendation |
|---|---|---|
| Another deployed copy | Army growth vs clutter | Secondary |
| Automatic merge | Fast vs less choice | MVP candidate |
| Merge/deploy choice | Strategic vs extra UI | Later |
| Currency conversion | No waste vs less visible growth | Overflow fallback |
| Permanent shards | Familiar vs duplicate grind | Avoid initially |

Proposed merge milestones: level 1 base; level 2 +20% ATK/HP; level 3 skill upgrade; level 4 +25% ATK/HP; level 5 visual evolution/passive; level 6+ +8% additive stats per duplicate. All provisional; stacking rules require specification.

## 3. Progression and economy

### 3.1 Currency

Slotbound separates run Gold, shop Essence and persistent Originite, according to official updates and community documentation. Permanent upgrade tree includes capacity, rarity, Core upgrades, item slots, lives and other progression. [Upgrade guide][upgrades], [meta guide][meta], [patches][patches].

Slotphone should start with fewer currencies.

| Currency | Persistence | Earned from | Used for |
|---|---|---|---|
| Energy | Run-local | Kills/recharge | Spins |
| Credits | Persistent | Waves/bosses/quests | Hero upgrades/unlocks |
| Cores | Persistent, optional | Bosses/achievements | Skills |

Start with Energy and Credits only.

### 3.2 Spin economy

Candidate baseline: 3 starting Energy, 1 per spin, normal kill +0.10–0.20 Energy, elite +0.75, wave clear +1, storage cap 5. Emergency recharge +1 after five seconds without Energy is suggested; ensure there is no hard soft-lock.

Feedback loop: summon → kills → energy → summon. Test time to first summon and recovery from a losing streak independently.

### 3.3 Permanent upgrade curve

Candidate formula: cost(level) = round(100 × 1.18^(level−1)); power = base × 1.08^(level−1).

The research report supplied the following illustrative costs; these examples are retained as reported and must be recalculated against the formula before use.

| Upgrade | Reported example |
|---|---:|
| 1 → 2 | 100 |
| 2 → 3 | 118 |
| 3 → 4 | 139 |
| 5 → 6 | 194 |
| 10 → 11 | 445 |
| 20 → 21 | 2338 |
| 30 → 31 | 12285 |

### 3.4 Prototype parameters

| Parameter | Starting value | Test range |
|---|---:|---|
| Active roster | 6 | 5–7 |
| Natural successful-spin probability | ~20% | 18–25% |
| Effective win probability | ~30% | 25–35% |
| Energy per spin | 1 | Fixed candidate |
| Energy cap | 5 | 4–7 |
| Starting Energy | 3 | 2–4 |
| Wave Credits | 50 | 30–100 |
| Boss Credits | 300 | 200–500 |
| First upgrade | 100 | 75–150 |
| Cost multiplier | 1.18× | 1.12–1.22× |
| Stat growth / level | 8% | 5–10% |
| Merge 2 | +20% | 15–25% |
| Merge 3 | Skill improvement | Qualitative |
| Run length | 10 waves | 5–12 minutes |

None are approved balance values.

### 3.5 Progression alternatives and acquisition

Hero levels only are clear but offer less build diversity. Levels + run merges combine collection with session variation and are recommended. Equipment, skill trees and rarity ascension introduce inventory burden, content cost or duplicate grinding.

Character acquisition is unspecified. Options: progression milestones, direct earned-currency purchases, randomized acquisition. Start with milestone unlocks and direct purchases; adding random ownership on top of random combat would introduce RNG on RNG.

## 4. Mobile UX, prototype, assets

### 4.1 Portrait layout

```text
+--------------------------+
| Wave 7       Boss 42%    |
| Credits 720  Energy 3/5  |
+--------------------------+
|                          |
|       BATTLEFIELD        |
|  Hero  Hero     Enemy    |
|      Hero     Enemy      |
|                          |
+--------------------------+
|      SLOT MACHINE        |
|      A   B   A           |
|      C   C   C   WIN     |
|      F   A   D           |
|                          |
|        [ SPIN ]          |
|      Nudge     Auto      |
+--------------------------+
```

Thumb-accessible primary button. Inventory, upgrades, stats and quests should not compete with this control during combat. Use location art and distinct hero portraits. Win feedback: highlight tiles, trace line, short sound, optional haptic, hero portrait flash, physically spawn hero and show Merge +1 when appropriate.

Accessibility from early builds: reduced motion, screen shake toggle, haptics toggle, effect volume, color-independent rarity markers, high-contrast paylines, large text, optional confirmation for irreversible upgrades. [Reduced Motion][reduced], [Motion][motion], [Haptics][haptics].

### 4.2 Performance

Google recommends consistent 30 FPS at minimum for most games, with 60+ where appropriate; frame pacing and thermal/battery tradeoffs matter. [Android slow sessions][android-slow], [technical quality][android-quality].

Candidate modes: 30 FPS battery, 60 FPS standard, 60–120 FPS optional later. Prioritize clarity. Risk: many animated units, projectiles, damage numbers, particles and object creation. Consider pooling enemies, projectiles, damage numbers and effects after profiling. Slotbound's own patch notes report fixes for entity-heavy fights and effect stutters. [Patches][patches].

### 4.3 MVP feature set

Effort estimates are relative, not calendar estimates: S small, M medium, L large, XL very large.

| Feature | MVP | Effort |
|---|---|---|
| 3×3 board | Yes | M |
| Eight paylines | Yes | S |
| Six-hero roster | Yes | M |
| Inventory | Yes | M |
| Automatic battle | Yes | M |
| Duplicate merge | Yes | S |
| Persistent levels | Yes | M |
| Credits | Yes | S |
| Energy | Yes | S |
| Nudge | Candidate | S–M |
| Eight heroes | Proposed | L |
| Six normal enemies | Proposed | M |
| One boss | Yes | M |
| One biome | Yes | M |
| Ten waves | Proposed | M |
| Equipment | No | L |
| Factions | No | L |
| Offline rewards | No | M |
| PvP | No | XL |
| Battle pass | No | L |
| Character gacha | No | XL |
| Guilds | No | XL |

Prototype order: slot → generic unit → generic enemy → automatic damage. Validate satisfaction before adding progression. Then duplicate merging, distinct heroes, persistent upgrades, Nudge, and only then long-term progression. Nudge is a candidate for the later MVP pass, not a prerequisite for the first playable.

### 4.4 Asset inventory

| Asset | Count | Animation |
|---|---:|---|
| Player heroes | 8 | Idle, attack, hit, skill, KO |
| Hero portraits | 8 | Static/optional expressions |
| Slot icons | 8 | Static/highlight |
| Normal enemies | 6 | Idle, move, attack, hit, KO |
| Boss | 1 | Idle, 2 attacks, skill, hit, KO |
| Battlefield biome | 1 | Mostly static |
| Slot skin | 1 | Reel/highlight |
| Spawn VFX | 3 tiers | Reusable |
| Attack VFX | 6–10 | Reusable |
| UI icons | ~30 | Mostly static |
| Upgrade icons | ~12 | Static |
| Currency icons | 2–3 | Static |
| SFX | ~30–40 | Reusable |
| Music | 3–4 | Menu, battle, boss |

Candidate hero animation frame budgets: idle 6–10, attack 6–12, hit 3–5, skill 8–16, KO 6–10. Eight heroes at about 40 frames each implies ~320 hero frames excluding enemies/VFX.

Data-driven animation schema: hero_id, animation_id, frame_sequence, frame_duration, loop, hit_frame, vfx_event, audio_event. Local visual-cataloguing tools can index assets without coupling filenames to game logic. Candidate art must first enter saved/ for approval.

## 5. Risks, retention, monetization

**Collection dilution:** fixed active roster prevents unlocking a hero from weakening existing loadouts.

**Permanent power dominance:** research suggests tentative midgame power shares of 45–55% persistent progression, 25–35% run merges and 15–25% synergy/player decisions. These are targets rather than measured quantities; attribution requires a defined model.

**RNG frustration:** a six-symbol board has frequent misses. Candidate mitigations: Nudge, Hold, wild, transparent drought protection, guaranteed setup or weighted symbols. Research proposed a prototype drought rule: after 3 misses +15% favorable weighting, after 4 +30%, after 5 a near-match setup, after 6 a guaranteed line. Exact meaning of weights and actual displayed probabilities must be defined and tested; do not misrepresent random outcomes. None of these modifiers is approved.

**Passive viewing:** test meaningful input every 2–5 seconds without mandatory complexity. Spin, Nudge, merge choice, temporary skill, targeting or formation changes are candidates, not requirements. Do not tune for compulsive engagement; prioritize comprehensible choices and comfortable session length.

**Complexity:** Slotbound supports Cores, items, imprints, traits, subclasses, factions, permanent upgrades, Fate Stones and multiple modes. Patch history shows ongoing tuning. Start small: v0.1 heroes/spins/merging/upgrades; v0.2 skills/Nudge/formations; v0.3 synergies/artifacts; deeper collection later. [Patches][patches], [Cores][cores], [Imprints][imprints].

**Monetization:** unspecified. Keep real money separate from random combat outcomes. Candidates later: cosmetics, themes, optional ad removal, expansions, fixed-price character unlocks or supporter pack. Avoid paid spin energy, randomized characters, paid rerolls, paid pity resets, scarcity timers tied to paid currency. Apple's and Google's policies require disclosure for paid randomized virtual items. Simulated gambling affects age ratings depending on region. Review current policies before publishing. [Apple review][apple-review], [Google payments][google-pay], [Apple ratings][ratings].

Visual metaphor: sci-fi deployment terminal, energy, character symbols. Avoid cash-like currency, bet controls, real-money payouts or implications of financial winnings.

### Playtest measurements

Record spins/run, spins between successful lines, longest miss streak, duplicate merges, roster composition, time between inputs, failure wave, Credits earned/run and spent/session, upgrades selected, manipulation usage, quits and run length. Add time to first deployment and resource deadlock checks.

Core qualitative question: do players understand what they are trying to achieve after an unsuccessful spin, or do they simply repeat without a meaningful decision? Validate the former rather than optimizing arbitrary engagement benchmarks.

## 6. Recommended initial specification (proposal)

| System | Candidate |
|---|---|
| Platform | iOS + Android |
| Orientation | Portrait |
| Session | 5–12 minutes |
| Board | 3×3 |
| Paylines | 8 |
| MVP inventory | 8 heroes |
| Active roster | 6 |
| Battlefield capacity | 5 initially |
| Combat | Automatic |
| Primary input | Spin |
| Secondary input | Nudge candidate |
| Natural success rate | ~20% |
| Effective success rate | ~30% |
| Duplicate | Run-local merge |
| Permanent progression | Hero levels |
| Persistent currency | Credits |
| Run currency | Energy |
| Boss cadence | Every 10 waves |
| Acquisition | Campaign/direct earned unlock |
| Paid random acquisition | Not recommended |
| FPS | 60 default / 30 battery |
| Reduced motion | Required for public build |
| MVP monetization | None or cosmetic/direct later |

**Collect → Select → Spin → Spawn → Merge → Fight → Earn → Upgrade → Collect**

The closest feature to Slotbound is conversion of a slot result into a battlefield unit. The distinguishing feature is permanent character ownership: each summon should reference an owned hero instance, not merely a random class. Unlocking a new hero changes possible roster configurations; upgrading a hero changes the value of matching its symbol; run duplicates add temporary strength; bosses test the composition.

## 7. Sources

Primary official sources describe intent and confirmed high-level systems. Fan guides are evidence of observed mechanics, not authoritative immutable specifications. Specific reported costs and probabilities require independent validation.

- [Slotbound official Steam store][steam] — slot summons, automatic battles, absorption, promotions, Cores, items, progression.
- [Official Steam community news][patches] — balance, UI, progression, performance and Core changes.
- [Official demo store][demo] — core mechanics.
- [Inven Global developer interview][interview] — original design intent.
- [Community 3×3 board guide][board] and [slot machine reference][machine] — lines, symbols, resolution.
- [Community spin economy guide][spin] and [alternate guide][spin-alt] — cost pressure.
- [Community HUD guide][hud] — Nudge, Blast and resource systems.
- [Absorption][absorb], [imprints][imprints], [Cores][cores], [upgrades][upgrades], [meta progression][meta] — community mechanics documentation.
- [Apple App Review Guidelines][apple-review], [age-rating definitions][ratings], [Reduced Motion][reduced], [Haptics][haptics], [Motion][motion].
- [Google Play payments policy][google-pay].
- [Android slow sessions][android-slow] and [technical quality][android-quality].

[steam]: https://store.steampowered.com/app/4459590/
[patches]: https://steamcommunity.com/app/4459590/allnews/
[demo]: https://store.steampowered.com/app/4906570/Slotbound/
[interview]: https://www.invenglobal.com/articles/29038/slotbound-sells-200000-copies-created-solo-by-first-time-developer
[board]: https://slotbound.fun/guides/machine/slot-board/
[machine]: https://slotbound.net/slot-machine
[spin]: https://slotbound.fun/guides/machine/spin-economy/
[spin-alt]: https://slotbound.app/guides/spin-economy/
[hud]: https://slotbound.fun/guides/first-run/interface-decoded/
[absorb]: https://slotbound.fun/guides/units/absorb/
[imprints]: https://slotbound.net/imprints
[cores]: https://slotbound.net/cores
[upgrades]: https://slotbound.net/upgrades
[meta]: https://slotbound.fun/guides/meta/upgrades/
[apple-review]: https://developer.apple.com/app-store/review/guidelines/
[ratings]: https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions
[reduced]: https://developer.apple.com/help/app-store-connect/manage-app-accessibility/reduced-motion-evaluation-criteria
[haptics]: https://developer.apple.com/design/human-interface-guidelines/playing-haptics
[motion]: https://developer.apple.com/design/human-interface-guidelines/motion
[google-pay]: https://support.google.com/googleplay/android-developer/answer/9858738
[android-slow]: https://developer.android.com/topic/performance/issues/slow-session
[android-quality]: https://developer.android.com/quality/technical

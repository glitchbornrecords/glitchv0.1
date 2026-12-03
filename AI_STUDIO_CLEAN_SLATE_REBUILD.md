# *Crypt Extractor: GlitchBorn* — CLEAN-SLATE VISUAL & WORLD REWRITE ORDER

> **CRITICAL INSTRUCTION FOR AI STUDIO:**  
> Do **NOT** make tiny CSS tweaks or reuse old image plates. You are **SCRAPPING AND REBUILDING THE ENTIRE VISUAL LAYER FROM SCRATCH** — brand-new seamless 2.5D/3D-shaded worlds, brand-new characters/enemies/bosses, brand-new attacks/VFX, and brand-new menus — using our existing mechanics, story, audio, and `_legacy_visuals_reference/` strictly as **design reference**.

---

## STEP 1 — Physically Scrap the Old Visual Layer (MANDATORY FIRST COMMAND)
Run this script immediately from the repo root:
```bash
node scripts/scrap_old_visuals.mjs
```
- This moves all 39 legacy image plates out of `src/assets/images/` into `_legacy_visuals_reference/`.
- **HARD RULE:** NEVER import any file from `_legacy_visuals_reference/` in `src/`. Use `_legacy_visuals_reference/` **ONLY** to look at our canonical character designs (bearded hero in backwards black cap, weathered teal-copper Lilbot with amber eye & X-screw eye, horned beer-holding Lager Bot, Tape 01–04 bosses) and recreate them from scratch in the new unified art style.
- **KEEP 100% INTACT:**
  - All audio & covers in `public/assets/aistudio/` (`feed_king`, `fateful`, `cursery_rhymez`, `steel_and_flesh`).
  - All core gameplay mechanics, progression ladder (Tape 01–04 unlock rules, Difficulty 1→2 boss gating, mandatory first-boss auto-extract, `(Tape × Difficulty)` scaling), backpack grid engine, skills/synergies, paywall flags (`PAYWALL_ENFORCEMENT_ENABLED: false`), and canon story/dialogue (`src/data/tutorialScript.ts` — Cold-Open slam-in, Lilbot `"Oh, hey dipshit, you're finally awake."`, silent nameless husk, Lilbot invisible until Act III finale, Lager Bot, Hidden Glitch-Echoes).

---

## STEP 2 — The New Visual Standard (Seamless Cohesive Worlds + Subtle 3D Depth)

Every single pixel of the rebuilt game MUST hit this exact bar:

1. **Art Style Fusion:**
   - ***Hades* — Simplicity of Design:** Clean, uncluttered readable combat surfaces, bold instant-read silhouettes, strong negative space, and vibrant neon focal accents.
   - ***Darkest Dungeon* — Heavy-Ink Grit:** Thick `#09090D` hand-inked contours, angular shadow pools, crisp crosshatching, moody warm-vs-cold lighting contrast.
   - **Subtle 3D Directional Shading & Depth (NEW REQUIREMENT):** Every wall, cliff rim, staircase, doorway, bridge, prop, character, and boss MUST have **consistent directional top-left key light + warm/neon rim lighting + soft 3D bevels + grounded ambient-occlusion contact shadows** so objects feel physically carved into the world rather than flat stickers.
   - **Humour + *GlitchBorn* VHS:** Deadpan R-rated dark comedy rendered with dead-serious heavy inkwork + subtle cursed VHS scanlines, crisp OSD, and beat-synced RGB chromatic-split glitch bursts.

2. **Seamless Cohesive Worlds (NO Hard Tile Seams / NO Generic Edge Fades):**
   - **Scrap generic flat shape-edge alpha blending.** Every arena (`108×72` world space, `6×6` chunks) MUST render as **one continuous, cohesive handcrafted world**:
     - **Organic Seam Transitions:** Wall bases cast directional ambient-occlusion shadows onto the floor; floor cracks, moss, pooled water, mist, or cables bridge seamlessly across stone/wood/metal transitions.
     - **3D Cliff & Perimeter Depth:** Outer world boundaries drop off into layered parallax depth (inked cliff faces, mist/chasm depth, distant silhouetted architecture, rising embers/lightning) with beveled 3D stone/wood/steel ledges — NEVER abruptly clipped edges or generic radial fades.
     - **Unified Lighting & Shadows:** Every character, enemy, boss, obstacle, and prop shares the active world's directional key light, grounded `#09090D` contact shadow, and subtle neon rim-light (`src/data/biomePacks.ts`).

---

## STEP 3 — Rebuild ALL 4 Standalone Worlds From Scratch (`src/engine/PaintedArenaRenderer.ts` + `src/data/levelLayouts.ts`)

Rewrite `PaintedArenaRenderer.ts` to render all 4 Act I levels through one unified **Seamless 2.5D/3D-Shaded Biome Engine** (`BiomeRenderPack`) with bespoke freshly generated plates:

1. **Tape 01 — *Feed King* (`track_01_feed_king`):** *Chasm Clifftop Courtyard* — Beveled moonlit obsidian flagstones, sunken ossuary well, winding black-water chasm river with seamless stone embankments, twin arched stone bridges with 3D parapet depth, flickering amber braziers, drifting ash & violet glitch embers.
2. **Tape 02 — *Fateful* (`track_02_fateful`):** *Midnight Trauma Ward* — Storm-lit wet checkered clinical tile blending seamlessly into cracked gothic stone corridors, octagonal Nurses' Station island with warm desk lamps, sunken sparking MRI crater with 3D shattered concrete rim, diagonal storm rain & lightning flickers.
3. **Tape 03 — *Cursery Rhymez* (`track_03_cursery_rhymez`):** *Possessed Dollhouse & Nursery* — Warped miniature Victorian dollhouse hardwood & cracked porcelain nursery tile blending organically into peeling floral gothic wainscoting, Music-Box Crib Island, Humpty's Cracked Brick Wall doorway, Giant Cuckoo Clock landing, North Glowing Toybox Extraction Archway, creeping toxic-lime & moonlit-purple nursery mist + unique hazards (Toxic Mist Vents & Wind-Up Gear Craters).
4. **Tape 04 — *Steel and Flesh* (`track_04_steel_and_flesh`):** *Cyber-Forge & Cosmic Broadcast Spire* — Riveted 3D-beveled steel catwalks & cracked emerald-circuit lab plating over a deep crackling plasma chasm, Shattered Primate Containment Cages, Center Broadcast Voice Spire & Molten Dragon-Core Pit, Da Brig's Psychonaut Hover-Console, North Broadcast Extraction Gate, rising neon emerald lightning sparks + unique hazards (Live Circuit Conduits & Psychonaut Gravity Wells).

---

## STEP 4 — Generate ALL Brand-New Characters, Enemies, Bosses, Attacks & Menus From Scratch

Generate 100% NEW unified assets into `src/assets/v6/` (or clean replacements in `src/assets/images/`) with subtle 3D shading + heavy `#09090D` comic inkwork + crisp silhouettes:

1. **Characters & Skins:** Brand-new Hero (backwards black cap, bearded, rune obsidian armor), Lilbot (teal-copper, amber eye + X-screw eye), Lager Bot (horned barrel forge robot with foaming beer mug), CRT Archivist, plus 6 bespoke painted R-rated skins (*Diaper Menace*, *Tropical Castaway*, *Reaper Shroud*, *Chaos Experiment*, *Mini Lager-Horn*, *Cursed CRT Drone*).
2. **All 4 Level Enemy & Boss Rosters (28 unique units):**
   - Tape 01 (*Feed King*): Doomscroll Drone, Bot-Farm Caster, Moderation Brute, Glitch Imp → **Proxy Hound**, **Feed King**, **Overclocked Sovereign**.
   - Tape 02 (*Fateful* — solemn haunted ER, NO goofy cartoon faces): Flatline Wisp, Fluorescent Shade, IV-Drip Phantom, Code-Blue Warden → **Code Black**, **Waiting Room Reaper**, **Shattered Heart**.
   - Tape 03 (*Cursery Rhymez*): `PorcelainStalker`, `WindUpSoldier`, `JackInBoxMimic`, `StitchedPlushHorror` → **`ClockworkMatronMiniBoss`**, **`PorcelainMatriarchBoss`**, **`GrandDollhouseMawEncoreBoss`** (each with unique boss attack decks).
   - Tape 04 (*Steel and Flesh* — nobody sees Lilbot yet): `CyberLabMonkey`, `SuitEnforcerApe`, `PsychonautScout`, `EmberCircuitDrake` → **`SuitedSilverbackMiniBoss`** (Gorilla in a Suit), **`DaBrigPsychonautBoss`** (Psychonaut Alien), **`DragonDeepWithinEncoreBoss`** (Cyber-Mythic Dragon) (each with unique boss attack decks).
3. **All Combat Attacks, Pickups, Skills & Gear:** Brand-new 7 VFX/pickup plates (pure `#000000`, zero grid lines, crisp Hades × Darkest Dungeon comic energy with subtle 3D volume), 3 Core Skill plates, Active Boosts plate, Hub Emblems plate, and 6 Satchel Gear sheets.
4. **All Menus, Sanctuary, Splash & App Icon:**
   - Brand-new **Startup Splash** (`9:16`, Hero + Lilbot overlooking glowing VHS rift archway), **Sanctuary Clifftop** (`16:9`, cohesive 3D-shaded clifftop courtyard), **Diegetic Satchel**, **Lexicon Grimoire**, **Lager Bot Forge Hearth**, and **App Icon/Favicon** (`public/icons/` + `manifest.json`).
   - Rebuild `src/index.css` and every modal/HUD surface so **every screen from Startup Splash → Cold Open → Sanctuary → Portal Deck → Satchel → Stars → Lexicon/Echoes → Forge → Combat HUD** shares 100% unified **Hades-clean × Darkest Dungeon heavy-ink × subtle 3D bevel × GlitchBorn VHS** visual continuity.

---

## STEP 5 — Final Verification (MUST PASS)
1. Confirm ZERO files in `src/` import from `_legacy_visuals_reference/`.
2. Run `npm install && npx tsc --noEmit && npm run build` with **0 errors**.
3. Verify live preview:
   - Brand-new save clicks Enter → skips Sanctuary straight into *Feed King* with comic speech-bubble heckles → post-run Sanctuary opens with Lilbot Wake-Up.
   - Every arena renders as a **seamless, cohesive world with subtle 3D depth shading** (zero hard tile seams or generic edge fades).
   - All 4 standalone levels, all new sprites, all new attacks, and all new menus match 100% start to finish at 60 FPS.

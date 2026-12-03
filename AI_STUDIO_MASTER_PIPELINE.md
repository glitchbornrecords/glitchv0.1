# *Crypt Extractor: GlitchBorn* — AI Studio Master Visual & Level Pipeline Overhaul

> **HOW TO USE THIS FILE IN GOOGLE AI STUDIO:**  
> Drop this entire file into Google AI Studio (alongside the `glitchv0.1` repository) and say:  
> **"Execute `AI_STUDIO_MASTER_PIPELINE.md` from start to finish in order (Phase 1 → Phase 5). Do not skip any step, and run `npx tsc --noEmit && npm run build` after each phase."**

---

## 0. Non-Negotiable Guardrails (DO NOT BREAK)
1. **Stack:** React 19 + TypeScript + Vite 8 + Tailwind v4 + custom 2.5D Canvas engine (`108×72` world space, `6×6` = 36 chunks of `18×12` units).
2. **Paywalls Stay OPEN:** Keep `PAYWALL_ENFORCEMENT_ENABLED: false` and `PLAYTEST_ALL_FEATURES_OPEN: true` in `src/config/releaseFlags.ts`. Do NOT re-enable YouTube Music links (`YOUTUBE_MUSIC_LINKS_ENABLED: false`).
3. **Existing Audio & Covers Stay Intact:** Do NOT overwrite or rename `public/assets/aistudio/*.mp3` or the 4 track cover images (`feed_king`, `fateful`, `cursery_rhymez`, `steel_and_flesh`).
4. **Keep ALL Character References & Story 100% Intact (Visual Feel Overhaul Only):**
   - **PRESERVE EXACT CHARACTER DESIGNS:** Keep our canonical character designs & silhouettes (bearded survivor in backwards black snapback cap & rune obsidian armor from `cg_hero_obsidian_base_1796230588163.jpg`; weathered teal-and-copper Lilbot with glowing amber eye, X-screw eye & antenna from `gl_little_bot_canon_1796237940373.jpg`; horned barrel-chested beer-holding Lager Bot; Tape 01/02/03/04 bosses & covers including Gorilla in a Suit and Da Brig from `steel_and_flesh_cover.jpg`).
   - **DO NOT rewrite the story, dialogue, or progression** (`src/data/tutorialScript.ts`, `src/data/episodes.ts`, `src/data/longevity.ts`). We are **only transforming the entire game's visual feel & level pipeline** into **Hades Simplicity × Darkest Dungeon Heavy-Ink Grit × GlitchBorn Humour & VHS**.
   - **Already-Locked Grade A+ Assets Stay Intact:** Do NOT overwrite `gl_sanctuary_clifftop`, the 6 `fresh_*_v5` Tape 01/02 arena plates, `cg_hero_obsidian_base`, `gl_little_bot_canon`, `cartoon_gothic_cast_plate`, `cartoon_gothic_enemies_t1_plate`, `cartoon_gothic_bosses_t1_plate`, `gl_hospital_enemies_plate`, the 7 redrawn `vfx_*` plates, `cg_skills_plate_a/b/c`, `gl_active_boosts_plate`, or `cg_emblems_plate`.
5. **Canon Story & Progression Rules Stay Intact:**
   - **Cold Open:** Brand-new save (`tutorialPhase === 'cold_open'`) skips Sanctuary on Enter and slams straight into Tape 01 (*Feed King*) with condescending comic speech-bubble heckles, then wakes up in Sanctuary to Lilbot's `"Oh, hey dipshit, you're finally awake."`
   - **Nameless Silent Husk:** Protagonist never speaks; Lilbot explicitly mocks their silence.
   - **Lilbot Invisibility:** Nobody else (not even Tape 04's *Suited Silverback* or *Da Brig*) can see or hear Lilbot until the end of Act III.
   - **3-Act × 4-Song Season Ladder:** Tapes 01 & 02 start unlocked; Difficulty 2 locks until Main Boss kill with **mandatory first-boss auto-extract**; Tape 03 unlocks after clearing D1 & D2 on both Tape 01 & Tape 02; Tape 04 unlocks after clearing D1 & D2 on Tape 03.

---

## 1. Master Visual Formula (Every Asset, Shader, Particle & Pixel)

Every single screen, character, boss, arena, VFX, and menu MUST obey this exact 3-pillar blend:

1. ***Hades* — Simplicity of Design (Gameplay Readability):**
   - Clean, uncluttered floor planes with calm dark-slate/obsidian readability washes and generous negative space so enemies, telegraphs, and projectiles read instantaneously at 60 FPS on mobile.
   - Punchy, saturated neon focal points (portals, skills, hit-flashes, shrines) popping cleanly off muted grounds.
   - Minimal, high-contrast UI cards with crisp visual hierarchy and zero visual clutter.
2. ***Darkest Dungeon* — Feel (Heavy Ink, Grit & Moody Lighting):**
   - Heavy `#09090D` hand-inked contours, angular crosshatch shadows, deep ink-black corner vignettes, and dramatic warm-vs-cold lantern/clinical/neon light pools.
   - Weighty, grounded `#09090D` contact shadows under every hero, enemy, boss, and prop.
3. **More Humour + *GlitchBorn* Feel (Signature Identity):**
   - Deadpan R-rated dark comedy rendered with dead-serious graphic-novel inkwork (Lager Bot hammering junk with a beer, Lilbot heckling a silent husk, possessed toys, suited gorilla, Da Brig).
   - Cursed VHS Broadcast layer (`src/engine/VhsBroadcastFx.ts`): whisper-subtle scanlines, crisp corner OSD (`CH-01 // TAPE 01`), and timed `120–260ms` RGB chromatic-split + tracking-tear glitch bursts on Tape Insertion, Boss Spawns, Shrines, Crits, and Heavy Damage.
- **Hard Bans:** ZERO photorealism, ZERO live-action photography, ZERO soft glossy 3D CGI airbrushing, ZERO flat bright Saturday-morning vector cartoons, ZERO GPU-heavy `backdrop-blur` over live canvases.

**Locked Signal Palette:**
- Ink Black: `#09090D` | Obsidian Surface: `#12101E` | Slate Floor: `#3F495E–#5A667E`
- Glitch Violet: `#B347FF` / `#A855F7` | Arcane Cyan: `#22E5FF` / `#38BDF8`
- Hazard Crimson: `#EF4444` / `#E11D48` | Molten Amber: `#FF8A2B` / `#F59E0B`
- Toxic Lime / Emerald: `#84CC16` / `#22C55E` / `#4ADE80`

---

## 2. PHASE 1 — Data-Driven Visual Engine Architecture (Code Overhaul)

Refactor the rendering pipeline so **every level is 100% data-driven via `BiomeRenderPack`** — zero hardcoded `if (trackId === 'track_02_fateful')` branches anywhere!

### 2.1 Expand `src/data/biomePacks.ts`
Extend `BiomeRenderPack` so each tape declares:
- `trackId`, `biomeName`, `biomeTheme` (`'feed_king' | 'fateful' | 'dollhouse' | 'steel_and_flesh' | string`)
- **Hades Readability:** `floorReadabilityWash`, `groundShadowAlpha`, `unitRimColor`
- **Darkest Dungeon Mood:** `inkVignetteStrength`, `inkVignetteColor`, `lanternLightColor`, `ambientTint`
- **GlitchBorn Weather & VHS:** `weatherKind` (`'ash_embers' | 'storm_rain' | 'nursery_mist' | 'emerald_lightning'`), `weatherPrimary`, `weatherSecondary`, `weatherCount`, `beatPulseAlpha`, `glitchAccentColor`
- **5-Plate Asset Manifest:** `surfacesPlateUrl`, `landmarksPlateUrl`, `propsPlateUrl`, `enemiesPlateUrl`, `bossesPlateUrl` (so any future Act II / Act III / Open-World zone drops in purely by adding a pack!).

### 2.2 Upgrade `src/engine/PaintedArenaRenderer.ts`
- Drive chunk baking, surface tiling, landmark stamping, and dynamic overlays directly from `getBiomeRenderPack(activeTrackId)`.
- Keep **Priority Viewport Chunk Baking** (bake `3×3` chunks around spawn immediately, then 2 off-screen chunks/frame) for instant startup and smooth 60 FPS on mobile.
- Ensure `drawPaintedArenaDynamicOverlay` renders:
  1. Hades-style calm floor readability wash (`biomePack.floorReadabilityWash`).
  2. Darkest Dungeon heavy-ink corner vignette (`biomePack.inkVignetteColor` + `inkVignetteStrength`).
  3. Zero-allocation per-biome animated weather (`ash_embers`, `storm_rain`, `nursery_mist`, `emerald_lightning`).
  4. Beat-synced horizon VHS cassette-accent glow + landmark light pools.

### 2.3 Upgrade `src/engine/GothicUnitSprites.ts`
- Extend `BiomeVisualTheme` to `'raw' | 'sanctuary' | 'feed_king' | 'fateful' | 'dollhouse' | 'steel_and_flesh'`.
- Replace `isFateful ? TRACK_2_UNIT_KEYS : TRACK_1_UNIT_KEYS` with a clean `TRACK_UNIT_KEYS_BY_ID: Record<string, GothicUnitKey[]>` map so Tapes 01, 02, 03, 04 (and future Tapes 05–12) each pre-warm their own bespoke enemy/boss plates and evict inactive biomes cleanly.
- Add subtle **Hades × Darkest Dungeon unit grounding** in `GameSimulation.ts`: crisp `#09090D` ink contact shadow oval beneath every unit + subtle biome `unitRimColor` highlight ring under the Hero and active Bosses so silhouettes pop cleanly in dense swarms.

### 2.4 Upgrade `src/index.css` & UI Chrome
- Verify ALL panels, modals, cards, verdict plaques, satchel frames/slots, buttons, ribbon tabs, tarot cards, and minimap bezels use:
  - Bold `2px solid #09090D` comic ink borders.
  - Crisp comic offset shadows (`3px 3px 0 #09090D` on cards, `2px 2px 0 #09090D` collapsing on `:active` for buttons).
  - Subtle VHS neon inset rims & cyan/crimson glitch-offset accents on Verdict Plaques.
  - Zero `backdrop-blur` over live gameplay.

---

## 3. PHASE 2 — Replace the 6 Remaining Off-Style Legacy Plates (In-Place)

Generate and overwrite these **EXACT 6 files** in `src/assets/images/` using the Master Visual Formula above (strictly matching dimensions & layouts so zero imports break):

1. **`src/assets/images/startup_sanctuary_splash_1796180477719.jpg`** (`9:16` portrait, ~`768×1376`, NO text/logo):
   - Leave top 25% dark moonlit sky for title overlay.
   - Foreground right: Bearded male survivor in backwards black snapback cap and dark rune-etched obsidian armor with tattered cape, gripping a glowing rune broadsword (3/4 back-side view overlooking chasm).
   - Foreground left beside him: Small weathered teal-and-copper Lilbot (one glowing amber eye, one X-screw eye, glowing orange antenna).
   - Midground center: Towering gothic cracked stone archway portal swirling with crackling Glitch-Violet & Arcane-Cyan VHS static rift energy; jagged inked ruins under a crescent moon behind.

2. **`src/assets/images/gl_cast_comedy_plate_1796234367138.jpg`** (`3:2` landscape `2×2` grid, ~`1264×848`, PURE `#FFFFFF` WHITE background, NO grid lines/shadows/text):
   - TL (`Lager Bot`): Stocky weathered iron-and-oak barrel-chested forge robot in dented horned viking helmet, glowing tired amber visor eyes, holding up a foaming iron tankard of lager.
   - TR (`Moderation Brute`): Hulking scowling cyber-bouncer in grimy torn hi-vis vest over dark inked armor, cracked VR visor, gripping a massive riveted dark-red iron ban-hammer.
   - BL (`Cursed CRT Drone`): Battered retro dark-teal CRT hover-drone with cracked screen glowing with eerie cyan glitch static & faint skull scanlines.
   - BR (`CRT Archivist`): Cloaked gothic scholar in tattered dark-violet robes with weathered CRT monitor head displaying a glowing cyan runic eye, clutching a chained grimoire.

3. **`src/assets/images/gl_hospital_bosses_plate_1796234371808.jpg`** (`3:2` landscape `3×1` row, ~`1264×848`, PURE `#FFFFFF` WHITE background, NO grid lines/shadows, NO text or lettering anywhere on the bosses):
   - LEFT (`Code Black`): Towering rusted navy-slate armored emergency ambulance juggernaut mech with ambulance cab torso, cracked headlights, red-blue roof siren, hydraulic piston fists.
   - CENTER (`Waiting Room Reaper`): Tall grim skeletal Chief Surgeon in tattered clinical teal scrubs and weathered lab coat, cracked surgical headlamp, jagged bone-saw scythe, glowing green EKG pack on back.
   - RIGHT (`Shattered Heart`): Colossal haunting anatomical crimson-obsidian heart wrapped in heavy black iron chains, coiled green-amber EKG leads, and cracked clinical monitors pulsing with glitch static.

4. **`src/assets/images/diegetic_leather_satchel_1796033330087.jpg`** (`4:3` landscape, ~`720×538`, NO text/UI):
   - Top-down Grim Ink-Comic open dark-brown weathered gothic leather satchel on dark inked timber planks, dark purple-violet lined compartments, iron buckles, brass rivets, faint glowing violet glitch-thread stitching. Keep center dark and uncluttered for grid slots.

5. **`src/assets/images/glitch_lexicon_book_1795995515722.jpg`** (`4:3` landscape, ~`720×538`, NO text/gibberish writing):
   - Top-down Grim Ink-Comic open iron-bound occult grimoire on dark inked obsidian slate; crisp hand-inked gothic borders with corner skull crests and subtle violet/cyan VHS static cracks at edges; clean warm parchment center for readable UI text.

6. **`src/assets/images/diegetic_forge_anvil_1796033332622.jpg`** (`16:9` wide, ~`720×402`, NO text/UI):
   - Grim Ink-Comic gothic clifftop blacksmith forge interior at night. Left: blazing orange-amber inked stone hearth with hanging hammers/tongs. Right foreground: heavy dark-iron gothic anvil etched with glowing Glitch-Violet runes on cracked tree stump, with a foaming metal mug of lager resting beside it. Stormy moonlit mountains through a cracked arch behind.

---

## 4. PHASE 3 — Build Standalone **Tape 03: *Cursery Rhymez*** (Possessed Toys in a Possessed Dollhouse)

### 4.1 Generate 5 Grim Ink-Comic × VHS Plates
Palette: **Moonlit Dollhouse Purple (`#A855F7`) + Toxic Nursery Lime (`#84CC16`) + Blood-Red Doll-Eye (`#EF4444`)**.
1. `src/assets/images/fresh_dollhouse_surfaces_v5.jpg` (`1:1` `2×2` seamless tiles, NO divider lines): TL warped dollhouse hardwood; TR cracked porcelain nursery tile; BL peeling gothic floral dollhouse wallpaper / attic wainscoting; BR toxic lime nursery mist & toy-pit chasm.
2. `src/assets/images/fresh_dollhouse_landmarks_v5.jpg` (`1:1` `2×2` on `#FFFFFF` white): TL Glowing Nursery Toybox Extraction Archway; TR Giant Cracked Cuckoo Clock / Attic Staircase; BL Humpty's Cracked Brick Wall Doorway; BR Music-Box Crib Island.
3. `src/assets/images/fresh_dollhouse_props_v5.jpg` (`1:1` `2×2` on `#FFFFFF` white): TL Overturned giant wooden alphabet blocks & cracked doll parts; TR Rusted wind-up key pedestal / jack-o-lantern toy cage; BL Tangled marionette string pillar; BR Chalk nursery-rhyme summoning sigil (top-down decal).
4. `src/assets/images/dollhouse_enemies_t3_plate.jpg` (`1:1` `2×2` on `#FFFFFF` white): TL `PorcelainStalker` (cracked porcelain doll, glowing red eyes, scissor blades); TR `WindUpSoldier` (rusted tin soldier with brass back-key & bayonet); BL `JackInBoxMimic` (twisted gothic jack-in-the-box on iron spring); BR `StitchedPlushHorror` (ragged stitched teddy bear with red button eyes & metal claws).
5. `src/assets/images/dollhouse_bosses_t3_plate.jpg` (`3:2` `3×1` row on `#FFFFFF` white): LEFT `ClockworkMatronMiniBoss` (clockwork nanny with pendulum blade); CENTER `PorcelainMatriarchBoss` (cracked porcelain queen on violet marionette strings with sewing-needle lances); RIGHT `GrandDollhouseMawEncoreBoss` (living miniature Victorian dollhouse split open into wooden jaws & toy-limb tentacles).

### 4.2 Wire Tape 03 Standalone Level
- `src/data/types.ts`: Add the 7 Tape 03 archetypes to `EnemyArchetype`.
- `src/data/enemies.ts`: Add full bestiary entries & stats for all 7 archetypes.
- `src/engine/GothicUnitSprites.ts`: Register all 7 sprites under `'dollhouse'` (`TRACK_3_UNIT_KEYS`).
- `src/data/levelLayouts.ts`: Build handcrafted 36-chunk (`108×72`) `HANDCRAFTED_LEVELS.track_03_cursery_rhymez` — multi-room Possessed Dollhouse Attic with wide navigable doorways, 360° kiting loops around Music-Box Crib Island, West Cracked Wall, East Cuckoo Clock Landing, North Toybox Extraction Archway, plus Toxic Nursery Mist & Wind-Up Gear Crater hazards.
- `src/data/tracks.ts`: Point `track_03_cursery_rhymez` roster & bosses to the 7 new archetypes.
- `src/engine/GameSimulation.ts`: Implement unique boss attack decks for all 3 Tape 03 bosses + Dollhouse terrain hazards.

---

## 5. PHASE 4 — Build Standalone **Tape 04: *Steel and Flesh*** (Cyber-Forge & Cosmic Broadcast Spire · Becoming A Voice)

### 5.1 Generate 5 Grim Ink-Comic × VHS Plates
Palette: **Toxic Neon Emerald Lightning (`#22C55E` / `#4ADE80`) + Glowing Crimson Red (`#EF4444`) + Forged Obsidian-Chrome** (matching `public/assets/aistudio/steel_and_flesh_cover.jpg`).
1. `src/assets/images/fresh_steelflesh_surfaces_v5.jpg` (`1:1` `2×2` seamless tiles, NO divider lines): TL riveted dark-iron steel floor grating; TR cracked neon-circuit lab deck plating; BL armored cyber-forge bulkhead walls; BR crackling emerald plasma circuit chasm.
2. `src/assets/images/fresh_steelflesh_landmarks_v5.jpg` (`1:1` `2×2` on `#FFFFFF` white): TL Broadcast Voice Spire Extraction Gate; TR Shattered Primate Containment Cage; BL Da Brig's Psychonaut Hover-Console; BR Molten Dragon-Core Conduit Pit.
3. `src/assets/images/fresh_steelflesh_props_v5.jpg` (`1:1` `2×2` on `#FFFFFF` white): TL Snapped cybernetic cable coils & broken containment pylons; TR Sparking neon server monolith; BL Dragon-claw scorched armor barricade; BR Glowing emerald-crimson Broadcast Frequency Sigil (top-down decal).
4. `src/assets/images/steelflesh_enemies_t4_plate.jpg` (`1:1` `2×2` on `#FFFFFF` white): TL `CyberLabMonkey` (feral cybernetic lab monkey with dangling emerald wires & red eyes); TR `SuitEnforcerApe` (cyber-ape bruiser in ripped pinstripe suit with steel gauntlets); BL `PsychonautScout` (floating alien saucer-eye drone in emerald nebula lightning); BR `EmberCircuitDrake` (winged cyber-mythic baby dragon of riveted steel & crimson magma ribs).
5. `src/assets/images/steelflesh_bosses_t4_plate.jpg` (`3:2` `3×1` row on `#FFFFFF` white): LEFT `SuitedSilverbackMiniBoss` (towering silverback gorilla in torn obsidian business suit & tie, glowing red eyes, chrome lightning knuckles); CENTER `DaBrigPsychonautBoss` (tall hooded grey-emerald psychonaut alien with black cosmic eyes & orbiting neon frequency rings); RIGHT `DragonDeepWithinEncoreBoss` (colossal cyber-mythic dragon of riveted obsidian steel, bone, and molten crimson-emerald flame).

### 5.2 Wire Tape 04 Standalone Level
- `src/data/types.ts`: Add the 7 Tape 04 archetypes to `EnemyArchetype`.
- `src/data/enemies.ts`: Add full bestiary entries & stats for all 7 archetypes (keeping canon: nobody sees Lilbot yet).
- `src/engine/GothicUnitSprites.ts`: Register all 7 sprites under `'steel_and_flesh'` (`TRACK_4_UNIT_KEYS`).
- `src/data/levelLayouts.ts`: Build handcrafted 36-chunk (`108×72`) `HANDCRAFTED_LEVELS.track_04_steel_and_flesh` — West Shattered Containment Cages, Center Broadcast Voice Spire & Molten Dragon-Core Pit (full 360° kiting lanes), East Da Brig Psychonaut Pad, North Broadcast Spire Extraction Archway, plus beat-synced Live Circuit Conduits & Psychonaut Gravity Wells.
- `src/data/tracks.ts`: Point `track_04_steel_and_flesh` roster & bosses to the 7 new archetypes.
- `src/engine/GameSimulation.ts`: Implement unique boss attack decks for `SuitedSilverbackMiniBoss` (leap slams + shockwaves), `DaBrigPsychonautBoss` (portal teleports + frequency-spiral waves + gravity wells), and `DragonDeepWithinEncoreBoss` (sweeping molten flame arcs + drake summons) + Tape 04 hazards.

---

## 6. PHASE 5 — Polish Pack & Final Build Verification

1. **App Icon & Favicon (`public/icons/` + `public/manifest.json` + `index.html`):**
   - Generate a bold Grim Ink-Comic × VHS square app icon (`512×512` + `192×192` + `favicon.png`) featuring Lilbot's glowing amber & X-screw eyes crackling with Glitch-Violet VHS static on `#09090D`, and wire it into `public/manifest.json` and `index.html`.
2. **Painted 6 R-Rated Skins Plate (`src/assets/images/gl_skins_plate_v1.jpg` + `src/data/skins.ts` + `src/engine/GothicUnitSprites.ts`):**
   - Generate a `3×2` Grim Ink-Comic plate on `#FFFFFF` white for the 6 unlockable/store skins (*Diaper Menace*, *Tropical Castaway*, *Reaper Shroud*, *Chaos Experiment*, *Mini Lager-Horn*, *Cursed CRT Drone*) and wire them so they render bespoke art instead of CSS tint filters.
3. **Final Verification Checklist (MUST PASS):**
   - `npm install && npx tsc --noEmit && npm run build` exits with **0 errors**.
   - Zero broken image/audio URLs and zero runtime console errors across:
     1. Brand-new save → Enter → skips Sanctuary straight into *Feed King* with comic speech-bubble heckles.
     2. Post-run → Sanctuary opens with Lilbot Wake-Up (`"Oh, hey dipshit, you're finally awake."`).
     3. First Main Boss kill → **mandatory auto-extract** + unlocks Difficulty 2.
     4. All 4 standalone levels (`Feed King`, `Fateful`, `Cursery Rhymez`, `Steel and Flesh`) render their own 36-chunk arenas, bespoke enemies/bosses, Hades readability wash, Darkest Dungeon heavy-ink vignette, and GlitchBorn animated weather at 60 FPS.
     5. Lexicon → `Echoes` sub-tab displays the 6 Hidden Glitch-Echoes cleanly.

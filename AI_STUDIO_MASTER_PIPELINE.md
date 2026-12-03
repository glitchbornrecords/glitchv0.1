# *Crypt Extractor: GlitchBorn* — AI Studio Full Visual & Level Pipeline Rebuild

> **HOW TO USE THIS FILE IN GOOGLE AI STUDIO:**  
> Drop this entire file into Google AI Studio (with the `glitchv0.1` repository open) and say:  
> **"Execute `AI_STUDIO_MASTER_PIPELINE.md` from start to finish (Phase 1 → Phase 6). Redraw ALL sprites, characters, enemies, bosses, arenas, attacks, gear, skills, and menus into one 100% unified Hades × Darkest Dungeon × GlitchBorn art style while keeping our character references, audio, story, and progression logic intact. Run `npx tsc --noEmit && npm run build` after each phase."**

---

## 0. Non-Negotiable Locks (KEEP 100% INTACT)
1. **Keep ALL Character References & Identity:**
   - **Protagonist (Nameless Silent Husk):** Bearded male survivor wearing a backwards black snapback cap, dark rune-etched obsidian armor/hoodie with tattered cape, rune broadsword (reference existing `cg_hero_obsidian_base_1796230588163.jpg` & `cartoon_gothic_cast_plate_1796229124271.jpg` for design identity ONLY — redraw from scratch in the new unified style!).
   - **Lilbot:** Small weathered teal-and-copper companion robot with one glowing amber eye, one X-screw eye, and glowing orange antenna tip (reference `gl_little_bot_canon_1796237940373.jpg` for design identity — redraw in the new unified style!).
   - **Lager Bot:** Stocky barrel-chested iron-and-oak forge robot in a horned viking helmet holding a foaming tankard of lager.
   - **Tape 01–04 Cast & Covers:** Feed King, Proxy Hound, Overclocked Sovereign; Code Black, Waiting Room Reaper, Shattered Heart; Cursery Rhymez possessed toys (`cursery_rhymez_cover.jpg`); Steel and Flesh Suited Silverback Gorilla, Da Brig the Psychonaut Alien, and The Dragon Deep Within (`steel_and_flesh_cover.jpg`).
2. **Keep ALL Story, Dialogue, Audio & Progression Logic Intact:**
   - Do NOT rewrite `src/data/tutorialScript.ts` (Cold-Open slam-in into *Feed King*, Lilbot `"Oh, hey dipshit, you're finally awake."`, silent empty husk canon, Lilbot invisible to everyone until the end of Act III, Lager Bot's line, Hidden Glitch-Echoes).
   - Do NOT alter `src/config/releaseFlags.ts` (`PAYWALL_ENFORCEMENT_ENABLED: false`, `PLAYTEST_ALL_FEATURES_OPEN: true`, `YOUTUBE_MUSIC_LINKS_ENABLED: false`).
   - Do NOT touch `public/assets/aistudio/*.mp3` or the 4 cover images.
   - Keep the Tape 01–04 unlock ladder, Difficulty 1→2 boss-kill gating, mandatory first-boss auto-extract, and `(Tape × Difficulty)` scaling in `src/data/longevity.ts` & `src/engine/GameSimulation.ts`.

---

## 1. Master Unified Art Direction (Apply to EVERY SINGLE Sprite, Attack, Arena & Menu)

Every single asset in the game MUST be freshly generated/rebuilt under this **one unified visual law**:

- ***Hades* — Simplicity of Design:** Clean, uncluttered readable floor planes, bold instantly recognizable silhouettes, generous negative space, and razor-sharp saturated neon focal points so gameplay reads cleanly at 60 FPS on mobile.
- ***Darkest Dungeon* — Feel:** Heavy `#09090D` hand-inked contours, thick angular ink-black shadow pools (Mike Mignola / Chris Bourassa inkwork), gritty crosshatching, deep corner vignettes, and dramatic warm-vs-cold light pools.
- **More Humour + *GlitchBorn* Feel:** Deadpan R-rated dark comedy rendered with dead-serious heavy inkwork, accented by cursed VHS static, whisper-subtle scanlines, and crisp neon chromatic-split glints (`#B347FF` Glitch Violet, `#22E5FF` Arcane Cyan, `#EF4444` Hazard Crimson, `#FF8A2B` Molten Amber, `#84CC16` / `#22C55E` Toxic Lime/Emerald).
- **Hard Bans:** ZERO photorealism, ZERO photography, ZERO soft airbrushed 3D CGI, ZERO flat Saturday-morning vector cartoons, ZERO grid divider lines on sprite sheets, ZERO `backdrop-blur` over live canvases.

---

## 2. PHASE 1 — Full Data-Driven Visual Engine & Menu Overhaul (Code)

1. **`src/data/biomePacks.ts` + `src/engine/PaintedArenaRenderer.ts`:**
   - Ensure ALL 4 Act I levels (`track_01_feed_king`, `track_02_fateful`, `track_03_cursery_rhymez`, `track_04_steel_and_flesh`) are 100% driven by `BiomeRenderPack` (no hardcoded `isFateful` / `feed_king` switches):
     - **Hades Readability Wash:** calm floor tint so inked characters & neon attacks pop effortlessly.
     - **Darkest Dungeon Ink Vignette & Light Pools:** heavy `#09090D` outer shadow frame + warm/eerie landmark light pools.
     - **GlitchBorn Weather:** `ash_embers` (Tape 01), `storm_rain` (Tape 02), `nursery_mist` (Tape 03), `emerald_lightning` (Tape 04), plus beat-synced VHS horizon glow.
2. **`src/engine/GothicUnitSprites.ts` + `src/engine/GameSimulation.ts`:**
   - Extend `BiomeVisualTheme` to `'raw' | 'sanctuary' | 'feed_king' | 'fateful' | 'dollhouse' | 'steel_and_flesh'` with a clean `TRACK_UNIT_KEYS_BY_ID` map.
   - Render grounded heavy-ink `#09090D` contact shadows + subtle biome rim-light under the Hero & active Bosses, plus crisp comic hit-flash contrast on crits/boss spawns.
3. **`src/engine/CombatVfxRenderer.ts`:**
   - Keep `#09090D` heavy comic ink outlines on all procedural lightning, slash rims, enemy projectiles, and crit starbursts; tight quad crop (`0.025`) with crisp silhouette falloff.
4. **`src/index.css` & ALL Menu/HUD Components (`Camp25DView`, `CrawlerSheetModal`, `GameHud`, `RunModals`, `SettingsPanel`, `LilbotDialogueOverlay`, `StartupLoadingScreen`):**
   - Full **Hades-clean × Darkest Dungeon heavy-ink × GlitchBorn VHS** UI overhaul:
     - Bold `2px solid #09090D` ink frames, crisp `3px 3px 0 #09090D` comic offset drop shadows (collapsing to `0 0 0` on button press), sharp VHS neon inset rims, and cyan/crimson glitch-offset accents on Verdict Plaques & Lilbot dialogue.
     - Zero soft translucent glassmorphism or `backdrop-blur`.

---

## 3. PHASE 2 — Regenerate ALL Characters, Enemies, Bosses & Skins (Unified Style)

Overwrite these **exact filenames** (preserving exact `cols × rows` & pure `#FFFFFF` white background where chroma-keyed, or `#000000` where noted; NO grid lines, NO floor shadows, NO text):

1. `src/assets/images/cg_hero_obsidian_base_1796230588163.jpg` (`1:1`, `#FFFFFF` white) — Canonical bearded hero in backwards black cap, dark rune obsidian armor, tattered cape, glowing rune broadsword.
2. `src/assets/images/gl_little_bot_canon_1796237940373.jpg` (`1:1`, `#FFFFFF` white) — Canonical weathered teal-and-copper Lilbot (glowing amber eye, X-screw eye, orange antenna).
3. `src/assets/images/cartoon_gothic_cast_plate_1796229124271.jpg` (`3:2`, `3×2` grid on `#000000` black) — 3 Hero silhouettes (hoodie, purple gothic coat, pauldron) + Lilbot + Iron Forge Golem + CRT Archivist.
4. `src/assets/images/gl_cast_comedy_plate_1796234367138.jpg` (`3:2`, `2×2` on `#FFFFFF` white) — TL Horned Beer-Holding Lager Bot; TR Moderation Brute with ban-hammer; BL Cursed CRT Hover-Drone; BR Cloaked CRT Archivist.
5. `src/assets/images/cartoon_gothic_enemies_t1_plate_1796229124440.jpg` (`1:1`, `2×2` on `#000000` black) — Tape 01 *Feed King* enemies: Doomscroll CRT Drone, Bot-Farm Skeleton Caster, Moderation Armored Brute, Glitch Imp.
6. `src/assets/images/cartoon_gothic_bosses_t1_plate_1796229131079.jpg` (`16:9`, `3×1` on `#000000` black) — Tape 01 bosses: Proxy Hound (Mini), Feed King with CRT wall (Main), Overclocked Sovereign (Encore).
7. `src/assets/images/gl_hospital_enemies_plate_1796234368452.jpg` (`1:1`, `2×2` on `#FFFFFF` white) — Tape 02 *Fateful* solemn haunted ER enemies: Flatline Wisp EKG, skeletal Fluorescent Shade orderly, gothic IV-Drip Phantom, armored Code-Blue Warden (NO goofy cartoon faces!).
8. `src/assets/images/gl_hospital_bosses_plate_1796234371808.jpg` (`3:2`, `3×1` on `#FFFFFF` white, NO text on armor) — Tape 02 bosses: Code Black ambulance juggernaut mech, Waiting Room Reaper skeletal Chief Surgeon, chained Shattered Heart with EKG monitors.
9. **NEW `src/assets/images/gl_skins_plate_v1.jpg`** (`3:2`, `3×2` on `#FFFFFF` white) — Wire into `src/data/skins.ts` & `GothicUnitSprites.ts` to replace CSS tint filters with bespoke art for all 6 skins: *Diaper Menace*, *Tropical Castaway*, *Reaper Shroud*, *Chaos Experiment*, *Mini Lager-Horn*, *Cursed CRT Drone*.

---

## 4. PHASE 3 — Regenerate ALL Combat Attacks, Pickups, Skills, Gear & Menu Art

Overwrite these **exact filenames** in the same unified **Hades × Darkest Dungeon × GlitchBorn** style (ZERO divider lines, ZERO text):

- **7 Attack & Pickup VFX Plates (pure `#000000` black, directional projectiles pointing RIGHT `→`):**
  1. `vfx_plate_core_projectiles_1796167224883.jpg` (`1:1` `2×2`: TL GlitchBolt `→`, TR RivetShot `→`, BL VoidSpark `→`, BR BlightOrb)
  2. `vfx_plate_melee_orbits_1796167225811.jpg` (`1:1` `2×2`: TL PhysicalStab crescent curving RIGHT `)`, TR CableLash emerald chain whip, BL PhantomOrbit cyan scythe, BR OrbitalSaw runed buzzsaw)
  3. `vfx_plate_novas_zones_1796167228718.jpg` (`1:1` `2×2`: TL EmberHex hexagram, TR EmberHex starburst, BL RiftPulse shattered violet ring, BR AcidMist bubbling lime ring)
  4. `vfx_plate_keystone_evolutions_1796167229094.jpg` (`1:1` `2×2`: TL ArcRail double-helix lance `→`, TR KineticCleave blade ring, BL SanguinePyre fire vortex, BR VenomEdge acid vortex)
  5. `vfx_plate_boosts_rifts_1796167230068.jpg` (`1:1` `2×2`: TL CrimsonBolt spear `→`, TR OverclockSurge rune halo, BL Impact Starburst, BR EdgeRift void tear)
  6. `vfx_plate_pickups_1796169462222.jpg` (`1:1` `2×2`: TL Cyan Mana Wisp, TR Violet XP Shard, BL Gold Relic Astrolabe Orb, BR Crimson HP Heart Phial)
  7. `vfx_phantom_saw_glaive_1796172269217.jpg` (`1:1` single centered serrated steel & cyan-rune crescent saw-glaive)
- **5 Icon Plates:** `cg_skills_plate_a/b/c_*.jpg`, `gl_active_boosts_plate_*.jpg`, `cg_emblems_plate_*.jpg` (matching heavy `#09090D` ink medallions).
- **6 Satchel Gear Sheets (`2×2` on `#000000` black):** `gothic_weapons_sheet_*.jpg`, `gothic_staves_sheet_*.jpg`, `gothic_armor_sheet_*.jpg`, `gothic_phials_sheet_*.jpg`, `gothic_scrolls_sheet_*.jpg`, `gothic_relics_sheet_*.jpg`.
- **5 Menu, Splash & Sanctuary Art Plates:**
  1. `startup_sanctuary_splash_1796180477719.jpg` (`9:16` portrait, top 25% dark sky, Hero + Lilbot overlooking glowing VHS rift archway).
  2. `gl_sanctuary_clifftop_1796234358743.jpg` (`16:9` moonlit clifftop Sanctuary courtyard with warm lanterns & purple central rune circle).
  3. `diegetic_leather_satchel_1796033330087.jpg` (`4:3` top-down inked leather & purple-velvet satchel, dark uncluttered center).
  4. `glitch_lexicon_book_1795995515722.jpg` (`4:3` top-down inked iron-bound grimoire with skull corner borders & clean parchment center).
  5. `diegetic_forge_anvil_1796033332622.jpg` (`16:9` inked gothic blacksmith forge hearth + rune anvil + Lager Bot's beer mug).
- **App Icon & Favicon:** Generate `public/icons/icon-512.png`, `icon-192.png`, `favicon.png` (Lilbot's glowing amber & X-screw eyes crackling with Glitch-Violet VHS static on `#09090D`) and wire into `public/manifest.json` & `index.html`.

---

## 5. PHASE 4 — Rebuild Tape 01 & Tape 02 Arenas + Build Standalone Tape 03 & Tape 04 Levels

All 4 Act I levels MUST share the exact same `6×6` (36-chunk, `108×72`) architectural standard and Hades × Darkest Dungeon × GlitchBorn rendering:

- **Tape 01 (*Feed King*) & Tape 02 (*Fateful*) Arena Plates:** Refresh the 6 `fresh_*_v5` plates + `gl_arena_props_sheet` + `cg_world_props_plate` in the exact unified inkwork so all 4 levels look painted by the same studio.
- **Tape 03 (*Cursery Rhymez* — Possessed Toys in a Possessed Dollhouse):**
  - Generate 5 plates (`fresh_dollhouse_surfaces_v5.jpg`, `fresh_dollhouse_landmarks_v5.jpg`, `fresh_dollhouse_props_v5.jpg`, `dollhouse_enemies_t3_plate.jpg` `2×2`, `dollhouse_bosses_t3_plate.jpg` `3×1`).
  - Add 7 archetypes (`PorcelainStalker`, `WindUpSoldier`, `JackInBoxMimic`, `StitchedPlushHorror`, `ClockworkMatronMiniBoss`, `PorcelainMatriarchBoss`, `GrandDollhouseMawEncoreBoss`) to `types.ts`, `enemies.ts`, `GothicUnitSprites.ts`, `tracks.ts`, and `GameSimulation.ts` (unique 3-boss attack decks + Toxic Nursery Mist & Wind-Up Gear Crater hazards).
  - Build handcrafted 36-chunk `HANDCRAFTED_LEVELS.track_03_cursery_rhymez` in `levelLayouts.ts` (Music-Box Crib Island, Humpty's Cracked Wall, Giant Cuckoo Clock, North Toybox Extraction Archway).
- **Tape 04 (*Steel and Flesh* — Cyber-Forge & Cosmic Broadcast Spire · Becoming A Voice):**
  - Generate 5 plates (`fresh_steelflesh_surfaces_v5.jpg`, `fresh_steelflesh_landmarks_v5.jpg`, `fresh_steelflesh_props_v5.jpg`, `steelflesh_enemies_t4_plate.jpg` `2×2`, `steelflesh_bosses_t4_plate.jpg` `3×1`).
  - Add 7 archetypes (`CyberLabMonkey`, `SuitEnforcerApe`, `PsychonautScout`, `EmberCircuitDrake`, `SuitedSilverbackMiniBoss`, `DaBrigPsychonautBoss`, `DragonDeepWithinEncoreBoss`) to `types.ts`, `enemies.ts`, `GothicUnitSprites.ts`, `tracks.ts`, and `GameSimulation.ts` (unique 3-boss attack decks + Live Circuit Conduits & Psychonaut Gravity Wells; remember canon: nobody sees Lilbot until end of Act III).
  - Build handcrafted 36-chunk `HANDCRAFTED_LEVELS.track_04_steel_and_flesh` in `levelLayouts.ts` (Shattered Primate Containment Cages, Broadcast Voice Spire Core & Dragon-Core Conduit Pit, Da Brig Hover-Console, North Broadcast Extraction Gate).

---

## 6. PHASE 5 — Full Build & Playtest Verification

Run `npm install && npx tsc --noEmit && npm run build` and verify:
1. **0 TypeScript errors, 0 Vite build errors, 0 missing asset URLs, 0 runtime console errors.**
2. **Cold Open → Wake-Up:** Brand-new save clicks Enter → slams straight into *Feed King* with comic speech-bubble heckles → post-run Sanctuary opens with Lilbot's `"Oh, hey dipshit, you're finally awake."`
3. **Progression Ladder:** Tapes 01 & 02 open (D1 only); first Main Boss kill triggers **mandatory auto-extract** and unlocks D2; Tape 03 unlocks after D1 & D2 on Tapes 01 & 02; Tape 04 unlocks after D1 & D2 on Tape 03.
4. **Visual Unity:** Every single character, enemy, boss, attack, arena, and menu shares one cohesive **Hades Simplicity × Darkest Dungeon Heavy-Ink Grit × R-Rated Humour & GlitchBorn VHS** look at 60 FPS.

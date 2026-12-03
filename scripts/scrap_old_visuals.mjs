/**
 * Clean-Slate Visual Layer Reset Script for Google AI Studio
 *
 * Moves all legacy visual image plates out of `src/assets/images/` into
 * `_legacy_visuals_reference/` so AI Studio can inspect them strictly as
 * character/concept references while physically forcing a 100% fresh visual
 * rebuild (all new sprites, attacks, menus, and seamless 2.5D/3D-shaded worlds).
 *
 * Preserves 100% of:
 * - Gameplay simulation, progression, story, tutorial, audio, backpack, and services
 * - `public/assets/aistudio/` (all 4 MP3 tracks + 4 track cover images)
 *
 * Usage (run inside AI Studio / Node):
 *   node scripts/scrap_old_visuals.mjs
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SRC_IMAGES = path.join(ROOT, 'src', 'assets', 'images');
const REF_DIR = path.join(ROOT, '_legacy_visuals_reference');
const V6_DIR = path.join(ROOT, 'src', 'assets', 'v6');

if (!fs.existsSync(SRC_IMAGES)) {
  console.error('[scrap_old_visuals] Could not find src/assets/images. Run from repo root.');
  process.exit(1);
}

fs.mkdirSync(REF_DIR, { recursive: true });
fs.mkdirSync(V6_DIR, { recursive: true });

const files = fs
  .readdirSync(SRC_IMAGES)
  .filter((name) => /\.(?:jpe?g|png|webp)$/i.test(name));

let moved = 0;
for (const name of files) {
  const from = path.join(SRC_IMAGES, name);
  const to = path.join(REF_DIR, name);
  fs.renameSync(from, to);
  moved += 1;
}

const manifest = {
  status: 'CLEAN_SLATE_REQUIRED',
  movedLegacyPlatesCount: moved,
  referenceFolder: '_legacy_visuals_reference',
  rules: [
    'DO NOT import anything from _legacy_visuals_reference in src/.',
    'Generate 100% brand-new unified v6 assets in src/assets/v6/ (or replace exact slots in src/assets/images/).',
    'Every arena MUST use seamless cohesive world transitions with subtle 3D directional lighting, beveled edges, ambient occlusion, and grounded shadows (NO flat tile seams or generic radial edge fades).',
    'Visual identity: Hades simplicity of design x Darkest Dungeon heavy-ink grit x subtle 3D depth shading x R-rated humour & GlitchBorn VHS.',
    'Keep all character design references (Hero, Lilbot, Lager Bot, bosses) and all story/progression/audio files intact.',
  ],
  requiredGroups: [
    'v6_characters_and_skins',
    'v6_tape01_feed_king_world_and_foes',
    'v6_tape02_fateful_world_and_foes',
    'v6_tape03_cursery_rhymez_dollhouse_world_and_foes',
    'v6_tape04_steel_and_flesh_spire_world_and_foes',
    'v6_combat_vfx_and_pickups',
    'v6_skills_boosts_gear_and_emblems',
    'v6_menus_sanctuary_splash_and_app_icon',
  ],
};

fs.writeFileSync(
  path.join(V6_DIR, 'MANIFEST_TODO.json'),
  JSON.stringify(manifest, null, 2) + '\n',
  'utf-8',
);

console.log(`[scrap_old_visuals] Moved ${moved} legacy image plates -> _legacy_visuals_reference/`);
console.log('[scrap_old_visuals] Created src/assets/v6/MANIFEST_TODO.json');
console.log('[scrap_old_visuals] src/assets/images/ is now EMPTY. Begin 100% fresh visual rebuild per AI_STUDIO_CLEAN_SLATE_REBUILD.md.');

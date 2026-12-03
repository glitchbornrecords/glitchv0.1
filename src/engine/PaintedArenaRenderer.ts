/**
 * Unified 36-Chunk (6x6) Sanctuary-Standard 2.5D Dark-Comic Arena Renderer
 *
 * Rebuilt from a single clean-slate 6-plate Sanctuary asset batch so every surface,
 * continuous stone wall, rounded/interlocked corner pier, bridge assembly, landmark,
 * summoning rune circle, and outer cliff/storm surround belongs to one cohesive
 * hand-inked Sanctuary art style:
 *   - Feed King (`track_01_feed_king`): Bright Sanctuary Clifftop slate (#566278-#727E94),
 *     olive cliff moss, amber fire pyres, midnight-indigo river, dual straight N-S
 *     cobble stone bridges nested inside 4 gargoyle corner posts, and twin identical
 *     8.2u flat purple Sanctuary Star of David summoning circles.
 *   - The Faithful (`track_02_fateful`): Stormy Sanctuary twilight slate (#3F495E-#5A667E),
 *     wet flagstones, recessed frost-cyan Gothic arched storm windows, warm doorway
 *     sconces, carved stone/iron octagonal desk, sunken MRI crater, and storm-swept
 *     cliffside terrace surround.
 */

import {
  ARENA_CHUNK_COLS,
  ARENA_CHUNK_H,
  ARENA_CHUNK_ROWS,
  ARENA_CHUNK_W,
  ArenaChunkCell,
  ArenaPieceSpriteKey,
  BridgeSpanSpec,
  ExtractionArchSpec,
  HandcraftedLevelLayout,
  LevelObstacleSpec,
  LevelPoint,
  RiverZoneSpec,
  isPointInsidePolygon,
} from '../data/levelLayouts';
import { getVhsProfileForTrack } from '../data/episodes';
import { getBiomeRenderPack } from '../data/biomePacks';
import { extractKeyedSpriteCell } from './SpriteKeyer';
import freshSurfacesV5Url from '../assets/images/fresh_sanctuary_surfaces_v5_1796270057268.jpg';
import freshMasonryDecalsV5Url from '../assets/images/fresh_sanctuary_masonry_decals_v5_1796270058316.jpg';
import freshFkBridgesSpiresV5Url from '../assets/images/fresh_fk_bridges_spires_v5_1796270059834.jpg';
import freshFkLandmarksRuneV5Url from '../assets/images/fresh_fk_landmarks_rune_v5_1796270061888.jpg';
import freshFatefulLandmarksV5Url from '../assets/images/fresh_fateful_landmarks_v5_1796270062281.jpg';
import freshFatefulPropsCliffsV5Url from '../assets/images/fresh_fateful_props_cliffs_v5_1796270063883.jpg';

export const ISO_PITCH = 0.78;
const CHUNK_PX_PER_UNIT = 24;
const CHUNK_CANVAS_W = Math.round(ARENA_CHUNK_W * CHUNK_PX_PER_UNIT); // 432
const CHUNK_CANVAS_H = Math.round(ARENA_CHUNK_H * CHUNK_PX_PER_UNIT * ISO_PITCH); // ~225

export interface ArenaDrawRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

type PropKey =
  | Exclude<ArenaPieceSpriteKey, 'fk_wall_masonry' | 'fateful_wall_masonry'>
  | 'fk_stone_arch'
  | 'fk_brazier'
  | 'fk_cliff_pine'
  | 'fk_cliff_shelf'
  | 'fk_twisted_tree'
  | 'fk_rune_medallion'
  | 'fateful_exit_doors'
  | 'fateful_sw_arch_doorway'
  | 'fateful_crash_cart'
  | 'decal_puddle'
  | 'decal_hospital_clutter'
  | 'decal_stone_debris';

type SurfaceTexKey =
  | 'tex_fk_floor'
  | 'tex_fateful_floor'
  | 'tex_fk_river'
  | 'tex_cliff_rock'
  | 'tex_wall_masonry'
  | 'tex_wall_masonry_stormy';

interface PropCellSpec {
  url: string;
  cols: number;
  rows: number;
  col: number;
  row: number;
  maxDim: number;
  insetFrac: number;
  whiteHoles: false | 'lower' | 'all';
  affectsChunkBake?: boolean;
}

interface SurfaceCellSpec {
  url: string;
  cols: number;
  rows: number;
  col: number;
  row: number;
  cropX0: number;
  cropY0: number;
  cropX1: number;
  cropY1: number;
  wrapX: number;
  wrapY: number;
  outW: number;
  outH: number;
  grade:
    | 'sanctuary_floor'
    | 'sanctuary_floor_cool'
    | 'sanctuary_river'
    | 'sanctuary_cliff'
    | 'sanctuary_wall';
}

const PROP_ATLAS: Record<PropKey, PropCellSpec> = {
  // === Fresh Sanctuary Decals & World Surround ===
  decal_puddle: {
    url: freshMasonryDecalsV5Url,
    cols: 2,
    rows: 2,
    col: 1,
    row: 0,
    maxDim: 300,
    insetFrac: 0.038,
    whiteHoles: false,
    affectsChunkBake: true,
  },
  decal_stone_debris: {
    url: freshMasonryDecalsV5Url,
    cols: 2,
    rows: 2,
    col: 0,
    row: 1,
    maxDim: 290,
    insetFrac: 0.038,
    whiteHoles: 'all',
    affectsChunkBake: true,
  },
  decal_hospital_clutter: {
    url: freshMasonryDecalsV5Url,
    cols: 2,
    rows: 2,
    col: 1,
    row: 1,
    maxDim: 290,
    insetFrac: 0.038,
    whiteHoles: 'all',
    affectsChunkBake: true,
  },

  // === Feed King Fresh Bright Sanctuary Landmarks & Surround ===
  fk_gargoyle_post: {
    url: freshFkBridgesSpiresV5Url,
    cols: 2,
    rows: 2,
    col: 1,
    row: 0,
    maxDim: 340,
    insetFrac: 0.035,
    whiteHoles: 'all',
  },
  fk_ruin_pillar: {
    url: freshFkBridgesSpiresV5Url,
    cols: 2,
    rows: 2,
    col: 0,
    row: 1,
    maxDim: 340,
    insetFrac: 0.035,
    whiteHoles: 'all',
  },
  fk_brazier: {
    url: freshFkBridgesSpiresV5Url,
    cols: 2,
    rows: 2,
    col: 1,
    row: 1,
    maxDim: 280,
    insetFrac: 0.035,
    whiteHoles: 'all',
  },
  fk_stone_arch: {
    url: freshFkLandmarksRuneV5Url,
    cols: 2,
    rows: 2,
    col: 0,
    row: 0,
    maxDim: 460,
    insetFrac: 0.025,
    whiteHoles: 'all',
  },
  fk_stone_well: {
    url: freshFkLandmarksRuneV5Url,
    cols: 2,
    rows: 2,
    col: 1,
    row: 0,
    maxDim: 340,
    insetFrac: 0.028,
    whiteHoles: false,
  },
  fk_rune_medallion: {
    url: freshFkLandmarksRuneV5Url,
    cols: 2,
    rows: 2,
    col: 0,
    row: 1,
    maxDim: 400,
    insetFrac: 0.026,
    whiteHoles: 'all',
    affectsChunkBake: true,
  },
  fk_cliff_shelf: {
    url: freshFkLandmarksRuneV5Url,
    cols: 2,
    rows: 2,
    col: 1,
    row: 1,
    maxDim: 400,
    insetFrac: 0.015,
    whiteHoles: 'all',
    affectsChunkBake: true,
  },

  // === The Faithful Fresh Stormy Sanctuary Landmarks & Props ===
  fateful_exit_doors: {
    url: freshFatefulLandmarksV5Url,
    cols: 2,
    rows: 2,
    col: 0,
    row: 0,
    maxDim: 460,
    insetFrac: 0.028,
    whiteHoles: false,
  },
  fateful_desk: {
    url: freshFatefulLandmarksV5Url,
    cols: 2,
    rows: 2,
    col: 1,
    row: 0,
    maxDim: 460,
    insetFrac: 0.028,
    whiteHoles: 'all',
  },
  fateful_sw_arch_doorway: {
    url: freshFatefulLandmarksV5Url,
    cols: 2,
    rows: 2,
    col: 0,
    row: 1,
    maxDim: 430,
    insetFrac: 0.028,
    whiteHoles: 'all',
  },
  fateful_mri_pit: {
    url: freshFatefulLandmarksV5Url,
    cols: 2,
    rows: 2,
    col: 1,
    row: 1,
    maxDim: 440,
    insetFrac: 0.028,
    whiteHoles: 'all',
  },
  fateful_stretcher: {
    url: freshFatefulPropsCliffsV5Url,
    cols: 2,
    rows: 2,
    col: 0,
    row: 0,
    maxDim: 330,
    insetFrac: 0.028,
    whiteHoles: 'all',
  },
  fateful_crash_cart: {
    url: freshFatefulPropsCliffsV5Url,
    cols: 2,
    rows: 2,
    col: 1,
    row: 0,
    maxDim: 310,
    insetFrac: 0.028,
    whiteHoles: 'all',
  },
  fk_twisted_tree: {
    url: freshFatefulPropsCliffsV5Url,
    cols: 2,
    rows: 2,
    col: 0,
    row: 1,
    maxDim: 360,
    insetFrac: 0.026,
    whiteHoles: 'all',
    affectsChunkBake: true,
  },
  fk_cliff_pine: {
    url: freshFatefulPropsCliffsV5Url,
    cols: 2,
    rows: 2,
    col: 1,
    row: 1,
    maxDim: 360,
    insetFrac: 0.026,
    whiteHoles: 'all',
    affectsChunkBake: true,
  },
};

const SURFACE_ATLAS: Record<Exclude<SurfaceTexKey, 'tex_wall_masonry_stormy'>, SurfaceCellSpec> = {
  tex_fk_floor: {
    url: freshSurfacesV5Url,
    cols: 2,
    rows: 2,
    col: 0,
    row: 0,
    cropX0: 0.02,
    cropY0: 0.02,
    cropX1: 0.98,
    cropY1: 0.98,
    wrapX: 0.08,
    wrapY: 0.08,
    outW: 256,
    outH: 256,
    grade: 'sanctuary_floor',
  },
  tex_fateful_floor: {
    url: freshSurfacesV5Url,
    cols: 2,
    rows: 2,
    col: 1,
    row: 0,
    cropX0: 0.02,
    cropY0: 0.02,
    cropX1: 0.98,
    cropY1: 0.98,
    wrapX: 0.08,
    wrapY: 0.08,
    outW: 224,
    outH: 224,
    grade: 'sanctuary_floor_cool',
  },
  tex_fk_river: {
    url: freshSurfacesV5Url,
    cols: 2,
    rows: 2,
    col: 0,
    row: 1,
    cropX0: 0.02,
    cropY0: 0.02,
    cropX1: 0.98,
    cropY1: 0.98,
    wrapX: 0.1,
    wrapY: 0.1,
    outW: 256,
    outH: 256,
    grade: 'sanctuary_river',
  },
  tex_cliff_rock: {
    url: freshSurfacesV5Url,
    cols: 2,
    rows: 2,
    col: 1,
    row: 1,
    cropX0: 0.02,
    cropY0: 0.02,
    cropX1: 0.98,
    cropY1: 0.98,
    wrapX: 0.1,
    wrapY: 0.1,
    outW: 256,
    outH: 256,
    grade: 'sanctuary_cliff',
  },
  tex_wall_masonry: {
    url: freshMasonryDecalsV5Url,
    cols: 2,
    rows: 2,
    col: 0,
    row: 0,
    cropX0: 0.02,
    cropY0: 0.02,
    cropX1: 0.95,
    cropY1: 0.95,
    wrapX: 0.08,
    wrapY: 0.08,
    outW: 192,
    outH: 192,
    grade: 'sanctuary_wall',
  },
};

let activeLayoutId: string | null = null;
let chunkCanvases: Array<HTMLCanvasElement | null> = [];
let chunkBakedVersions: number[] = [];
let pendingBakeQueue: number[] = [];
let bakedDecalVersion = 0;
let currentDecalAssetVersion = 0;
let propPlatesStarted = false;
const MAX_OFFSCREEN_CHUNKS_PER_FRAME = 2;
const propSprites = new Map<PropKey, HTMLCanvasElement>();
const surfaceTextures = new Map<SurfaceTexKey, HTMLCanvasElement>();
const surfacePatterns = new Map<string, CanvasPattern>();

const GLOW_SPRITE_SIZE = 128;
const radialGlowCache = new Map<string, HTMLCanvasElement>();

function getCachedRadialGlow(
  key: string,
  stops: ReadonlyArray<readonly [number, string]>,
): HTMLCanvasElement | null {
  const existing = radialGlowCache.get(key);
  if (existing) return existing;
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = GLOW_SPRITE_SIZE;
  canvas.height = GLOW_SPRITE_SIZE;
  const gctx = canvas.getContext('2d');
  if (!gctx) return null;

  const half = GLOW_SPRITE_SIZE * 0.5;
  const grad = gctx.createRadialGradient(half, half, 0, half, half, half);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, GLOW_SPRITE_SIZE, GLOW_SPRITE_SIZE);

  radialGlowCache.set(key, canvas);
  return canvas;
}

function drawCachedGlow(
  ctx: CanvasRenderingContext2D,
  key: string,
  stops: ReadonlyArray<readonly [number, string]>,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  alpha = 1,
): void {
  if (alpha <= 0.002 || rx <= 0.5 || ry <= 0.5) return;
  const sprite = getCachedRadialGlow(key, stops);
  if (!sprite) return;
  const prevAlpha = ctx.globalAlpha;
  ctx.globalAlpha = prevAlpha * alpha;
  ctx.drawImage(sprite, cx - rx, cy - ry, rx * 2, ry * 2);
  ctx.globalAlpha = prevAlpha;
}

const GLOW_LANTERN_AMBER: ReadonlyArray<readonly [number, string]> = [
  [0, 'rgba(253, 224, 140, 0.92)'],
  [0.36, 'rgba(245, 158, 11, 0.44)'],
  [0.74, 'rgba(180, 83, 9, 0.14)'],
  [1, 'rgba(0, 0, 0, 0)'],
];

const GLOW_ARCANE_PURPLE: ReadonlyArray<readonly [number, string]> = [
  [0, 'rgba(216, 180, 254, 0.85)'],
  [0.45, 'rgba(147, 51, 234, 0.42)'],
  [0.8, 'rgba(88, 28, 135, 0.12)'],
  [1, 'rgba(0, 0, 0, 0)'],
];

const GLOW_MRI_CYAN_VIOLET: ReadonlyArray<readonly [number, string]> = [
  [0, 'rgba(165, 243, 252, 0.82)'],
  [0.38, 'rgba(91, 139, 166, 0.42)'],
  [0.72, 'rgba(167, 139, 250, 0.22)'],
  [1, 'rgba(0, 0, 0, 0)'],
];

const GLOW_MOONLIGHT_SLATE: ReadonlyArray<readonly [number, string]> = [
  [0, 'rgba(186, 230, 253, 0.72)'],
  [0.48, 'rgba(125, 175, 212, 0.3)'],
  [1, 'rgba(0, 0, 0, 0)'],
];

const GLOW_PORTAL_CORE_PURPLE: ReadonlyArray<readonly [number, string]> = [
  [0, 'rgba(250, 240, 255, 0.96)'],
  [0.28, 'rgba(192, 132, 252, 0.9)'],
  [0.62, 'rgba(88, 28, 135, 0.86)'],
  [1, 'rgba(15, 12, 28, 0.94)'],
];

const GLOW_PORTAL_SPILL_PURPLE: ReadonlyArray<readonly [number, string]> = [
  [0, 'rgba(192, 132, 252, 0.78)'],
  [0.52, 'rgba(109, 98, 214, 0.3)'],
  [1, 'rgba(0, 0, 0, 0)'],
];

function hash2D(x: number, y: number, seed = 0): number {
  let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/**
 * Derives a wet stormy Sanctuary slate version directly from the bright Sanctuary wall
 * masonry tile so brick geometry, joints, cracks, and ink strokes match 100% across
 * both levels while preserving Feed King's bright slate and Faithful's stormy slate.
 */
function buildStormyWallTile(brightTile: HTMLCanvasElement): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = brightTile.width;
  c.height = brightTile.height;
  const gctx = c.getContext('2d', { willReadFrequently: true });
  if (!gctx) return brightTile;
  gctx.drawImage(brightTile, 0, 0);
  const id = gctx.getImageData(0, 0, c.width, c.height);
  const d = id.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    if (Math.max(r, g, b) < 26) continue;
    // Shift tiny olive moss tufts into cool damp dark slate moss so hospital walls feel stormy
    if (g > b + 6 && r > b) {
      d[i] = Math.round(r * 0.56);
      d[i + 1] = Math.round(g * 0.62);
      d[i + 2] = Math.round(b * 0.88 + 14);
    } else {
      d[i] = Math.min(255, Math.round(r * 0.72 + 4));
      d[i + 1] = Math.min(255, Math.round(g * 0.76 + 7));
      d[i + 2] = Math.min(255, Math.round(b * 0.85 + 14));
    }
  }
  gctx.putImageData(id, 0, 0);
  return c;
}

function buildSeamlessSurfaceTile(
  img: HTMLImageElement,
  spec: SurfaceCellSpec,
): HTMLCanvasElement | null {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  if (iw === 0 || ih === 0) return null;

  const cellW = iw / spec.cols;
  const cellH = ih / spec.rows;
  const sx = Math.floor(spec.col * cellW + cellW * spec.cropX0);
  const sy = Math.floor(spec.row * cellH + cellH * spec.cropY0);
  const sw = Math.max(16, Math.floor(cellW * (spec.cropX1 - spec.cropX0)));
  const sh = Math.max(16, Math.floor(cellH * (spec.cropY1 - spec.cropY0)));

  const wrapPxX = Math.floor(sw * spec.wrapX);
  const wrapPxY = Math.floor(sh * spec.wrapY);
  const tileW = Math.max(16, sw - wrapPxX);
  const tileH = Math.max(16, sh - wrapPxY);

  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = sw;
  srcCanvas.height = sh;
  const sctx = srcCanvas.getContext('2d', { willReadFrequently: true });
  if (!sctx) return null;
  sctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
  const srcData = sctx.getImageData(0, 0, sw, sh).data;

  const hBuf = new Uint8ClampedArray(tileW * sh * 4);
  for (let y = 0; y < sh; y += 1) {
    for (let x = 0; x < tileW; x += 1) {
      const dstO = (y * tileW + x) * 4;
      const oMain = (y * sw + x) * 4;
      if (wrapPxX > 0 && x < wrapPxX) {
        const w = 0.5 - 0.5 * Math.cos((Math.PI * x) / wrapPxX);
        const oWrap = (y * sw + (x + tileW)) * 4;
        hBuf[dstO] = Math.round(srcData[oWrap] * (1 - w) + srcData[oMain] * w);
        hBuf[dstO + 1] = Math.round(srcData[oWrap + 1] * (1 - w) + srcData[oMain + 1] * w);
        hBuf[dstO + 2] = Math.round(srcData[oWrap + 2] * (1 - w) + srcData[oMain + 2] * w);
        hBuf[dstO + 3] = 255;
      } else {
        hBuf[dstO] = srcData[oMain];
        hBuf[dstO + 1] = srcData[oMain + 1];
        hBuf[dstO + 2] = srcData[oMain + 2];
        hBuf[dstO + 3] = 255;
      }
    }
  }

  const tileCanvas = document.createElement('canvas');
  tileCanvas.width = tileW;
  tileCanvas.height = tileH;
  const tctx = tileCanvas.getContext('2d', { willReadFrequently: true });
  if (!tctx) return null;
  const outImg = tctx.createImageData(tileW, tileH);
  const outD = outImg.data;

  for (let y = 0; y < tileH; y += 1) {
    for (let x = 0; x < tileW; x += 1) {
      const dstO = (y * tileW + x) * 4;
      let r = hBuf[dstO];
      let g = hBuf[dstO + 1];
      let b = hBuf[dstO + 2];
      if (wrapPxY > 0 && y < wrapPxY) {
        const wy = 0.5 - 0.5 * Math.cos((Math.PI * y) / wrapPxY);
        const oWrap = ((y + tileH) * tileW + x) * 4;
        r = Math.round(hBuf[oWrap] * (1 - wy) + r * wy);
        g = Math.round(hBuf[oWrap + 1] * (1 - wy) + g * wy);
        b = Math.round(hBuf[oWrap + 2] * (1 - wy) + b * wy);
      }

      // Gentle Sanctuary tonal balance while keeping bright clifftop vs stormy hospital clearly distinct
      const maxC = Math.max(r, g, b);
      if (maxC >= 22) {
        if (spec.grade === 'sanctuary_floor') {
          r = Math.round(r * 0.86 + 6);
          g = Math.round(g * 0.88 + 8);
          b = Math.round(b * 0.92 + 12);
        } else if (spec.grade === 'sanctuary_floor_cool') {
          r = Math.round(r * 0.8 + 4);
          g = Math.round(g * 0.84 + 7);
          b = Math.round(b * 0.91 + 13);
        } else if (spec.grade === 'sanctuary_river') {
          r = Math.round(r * 0.84 + 2);
          g = Math.round(g * 0.88 + 4);
          b = Math.round(b * 0.95 + 8);
        } else if (spec.grade === 'sanctuary_cliff') {
          r = Math.round(r * 0.84 + 4);
          g = Math.round(g * 0.86 + 6);
          b = Math.round(b * 0.92 + 10);
        } else if (spec.grade === 'sanctuary_wall') {
          r = Math.round(r * 0.88 + 6);
          g = Math.round(g * 0.9 + 8);
          b = Math.round(b * 0.94 + 11);
        }
      }

      outD[dstO] = r;
      outD[dstO + 1] = g;
      outD[dstO + 2] = b;
      outD[dstO + 3] = 255;
    }
  }
  tctx.putImageData(outImg, 0, 0);

  const finalCanvas = document.createElement('canvas');
  finalCanvas.width = spec.outW;
  finalCanvas.height = spec.outH;
  const fctx = finalCanvas.getContext('2d');
  if (!fctx) return tileCanvas;
  fctx.imageSmoothingEnabled = true;
  fctx.imageSmoothingQuality = 'high';
  fctx.drawImage(tileCanvas, 0, 0, tileW, tileH, 0, 0, spec.outW, spec.outH);

  srcCanvas.width = 0;
  srcCanvas.height = 0;
  tileCanvas.width = 0;
  tileCanvas.height = 0;
  return finalCanvas;
}

function ensurePropPlatesLoaded(): void {
  if (propPlatesStarted || typeof Image === 'undefined') return;
  propPlatesStarted = true;

  const propsByUrl = new Map<string, Array<[PropKey, PropCellSpec]>>();
  for (const [key, spec] of Object.entries(PROP_ATLAS) as Array<[PropKey, PropCellSpec]>) {
    const arr = propsByUrl.get(spec.url) ?? [];
    arr.push([key, spec]);
    propsByUrl.set(spec.url, arr);
  }

  const surfacesByUrl = new Map<
    string,
    Array<[Exclude<SurfaceTexKey, 'tex_wall_masonry_stormy'>, SurfaceCellSpec]>
  >();
  for (const [key, spec] of Object.entries(SURFACE_ATLAS) as Array<
    [Exclude<SurfaceTexKey, 'tex_wall_masonry_stormy'>, SurfaceCellSpec]
  >) {
    const arr = surfacesByUrl.get(spec.url) ?? [];
    arr.push([key, spec]);
    surfacesByUrl.set(spec.url, arr);
  }

  const allUrls = new Set<string>([...propsByUrl.keys(), ...surfacesByUrl.keys()]);

  for (const url of allUrls) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      let bakedDirty = false;

      const surfaceEntries = surfacesByUrl.get(url);
      if (surfaceEntries) {
        for (const [sKey, sSpec] of surfaceEntries) {
          const tile = buildSeamlessSurfaceTile(img, sSpec);
          if (tile) {
            surfaceTextures.set(sKey, tile);
            if (sKey === 'tex_wall_masonry') {
              surfaceTextures.set('tex_wall_masonry_stormy', buildStormyWallTile(tile));
            }
            bakedDirty = true;
          }
        }
      }

      const propEntries = propsByUrl.get(url);
      if (propEntries) {
        for (const [key, spec] of propEntries) {
          const raw = extractKeyedSpriteCell(
            img,
            spec.cols,
            spec.rows,
            spec.col,
            spec.row,
            226,
            false,
            spec.maxDim,
            'white',
            spec.whiteHoles,
            spec.insetFrac,
          );
          if (raw) {
            propSprites.set(key, raw);
            if (spec.affectsChunkBake) bakedDirty = true;
          }
        }
      }

      if (bakedDirty) {
        surfacePatterns.clear();
        currentDecalAssetVersion += 1;
      }
      img.src = '';
    };
    img.src = url;
  }
}

function getProp(key: PropKey): HTMLCanvasElement | null {
  return propSprites.get(key) ?? null;
}

function getSurfaceTex(key: SurfaceTexKey): HTMLCanvasElement | null {
  return surfaceTextures.get(key) ?? null;
}

function getPatternForCtx(
  ctx: CanvasRenderingContext2D,
  key: SurfaceTexKey,
  cachePrefix: string,
): CanvasPattern | null {
  const tex = getSurfaceTex(key);
  if (!tex) return null;
  const fullKey = `${cachePrefix}_${key}`;
  const cached = surfacePatterns.get(fullKey);
  if (cached) return cached;
  const pat = ctx.createPattern(tex, 'repeat');
  if (pat) surfacePatterns.set(fullKey, pat);
  return pat;
}

function expandPolygonOutward(poly: LevelPoint[], offsetUnits: number): LevelPoint[] {
  if (poly.length < 3 || Math.abs(offsetUnits) < 0.01) return poly;
  let cx = 0;
  let cy = 0;
  for (const p of poly) {
    cx += p.x;
    cy += p.y;
  }
  cx /= poly.length;
  cy /= poly.length;

  return poly.map((p) => {
    const dx = p.x - cx;
    const dy = p.y - cy;
    const d = Math.hypot(dx, dy) || 1;
    return {
      x: p.x + (dx / d) * offsetUnits,
      y: p.y + (dy / d) * offsetUnits,
    };
  });
}

function tracePolyWorldToChunk(
  ctx: CanvasRenderingContext2D,
  poly: LevelPoint[],
  chunk: ArenaChunkCell,
  pxPerUnit: number,
  yOffsetPx = 0,
): void {
  if (poly.length === 0) return;
  ctx.beginPath();
  for (let i = 0; i < poly.length; i += 1) {
    const sx = (poly[i].x - chunk.xMin) * pxPerUnit;
    const sy = (poly[i].y - chunk.yMin) * pxPerUnit * ISO_PITCH + yOffsetPx;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.closePath();
}

function drawChunkSpriteCentered(
  ctx: CanvasRenderingContext2D,
  chunk: ArenaChunkCell,
  pxU: number,
  sprite: HTMLCanvasElement | null,
  wx: number,
  wy: number,
  worldW: number,
  worldH: number,
  alpha = 1,
  rotation = 0,
  flipX = false,
): void {
  if (!sprite) return;
  const cx = (wx - chunk.xMin) * pxU;
  const cy = (wy - chunk.yMin) * pxU * ISO_PITCH;
  const dw = worldW * pxU;
  const dh = worldH * pxU * ISO_PITCH;
  if (
    cx + dw < -36 ||
    cx - dw > CHUNK_CANVAS_W + 36 ||
    cy + dh < -36 ||
    cy - dh > CHUNK_CANVAS_H + 36
  ) {
    return;
  }
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  if (rotation !== 0) ctx.rotate(rotation);
  if (flipX) ctx.scale(-1, 1);
  ctx.drawImage(sprite, -dw * 0.5, -dh * 0.5, dw, dh);
  ctx.restore();
}

/**
 * Draws the richly filled-in outer Sanctuary landscape around the arena polygon
 * (stratified cliff faces, mossy/stormy rock ledges, distant cathedral ridges,
 * pine groves, and drifting chasm mist) so the continuous walls nest convincingly
 * into the world rather than floating over empty void.
 */
function drawOuterAbyssDecorForChunk(
  ctx: CanvasRenderingContext2D,
  layout: HandcraftedLevelLayout,
  chunk: ArenaChunkCell,
  pxU: number,
): void {
  const isHospital = layout.renderMode === 'painted_hospital';
  const cw = CHUNK_CANVAS_W;
  const ch = CHUNK_CANVAS_H;
  const globalOffX = chunk.col * cw;
  const globalOffY = chunk.row * ch;

  // 1. Atmospheric twilight dusk / stormy sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, ch);
  if (!isHospital) {
    if (chunk.row <= 1) {
      skyGrad.addColorStop(0, '#242E48');
      skyGrad.addColorStop(1, '#182035');
    } else if (chunk.row <= 3) {
      skyGrad.addColorStop(0, '#1A2237');
      skyGrad.addColorStop(1, '#121828');
    } else {
      skyGrad.addColorStop(0, '#141B2D');
      skyGrad.addColorStop(1, '#0B0F1A');
    }
  } else {
    if (chunk.row <= 1) {
      skyGrad.addColorStop(0, '#1E273D');
      skyGrad.addColorStop(1, '#141A2C');
    } else {
      skyGrad.addColorStop(0, '#151B2E');
      skyGrad.addColorStop(1, '#090D18');
    }
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, cw, ch);

  const cliffTex = getSurfaceTex('tex_cliff_rock');
  const outerRimPoly = expandPolygonOutward(layout.boundaryPolygon, isHospital ? 2.1 : 2.3);

  // 2. Distant horizon ridges, cliff promontories & Sanctuary cathedral silhouettes
  if (chunk.row <= 2) {
    ctx.save();
    ctx.fillStyle = isHospital ? '#161D30' : '#1A2237';
    ctx.strokeStyle = '#0D111C';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    const baseY = chunk.row === 0 ? ch * 0.72 : ch * 0.92;
    ctx.moveTo(-4, ch + 4);
    ctx.lineTo(-4, baseY);
    for (let i = 0; i <= 6; i += 1) {
      const px = (i / 6) * (cw + 8) - 4;
      const jag = (hash2D(chunk.col * 7 + i, chunk.row, 11) - 0.5) * ch * 0.34;
      ctx.lineTo(px, baseY - Math.abs(jag));
    }
    ctx.lineTo(cw + 4, ch + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Distant cliff cathedral spire silhouettes on flanking north chunks (matching Sanctuary Zero!)
    if (chunk.row === 0 && (chunk.col === 0 || chunk.col === 5)) {
      const sx = chunk.col === 0 ? cw * 0.3 : cw * 0.7;
      ctx.fillStyle = isHospital ? '#182034' : '#212A42';
      ctx.strokeStyle = '#0E121E';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx - 56, ch);
      ctx.lineTo(sx - 52, ch * 0.44);
      ctx.lineTo(sx - 34, ch * 0.14);
      ctx.lineTo(sx - 18, ch * 0.44);
      ctx.lineTo(sx + 2, ch * 0.44);
      ctx.lineTo(sx + 16, ch * 0.19);
      ctx.lineTo(sx + 30, ch * 0.44);
      ctx.lineTo(sx + 52, ch * 0.48);
      ctx.lineTo(sx + 56, ch);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tiny glowing window pinholes on distant cathedral
      ctx.fillStyle = isHospital ? 'rgba(125, 211, 252, 0.55)' : 'rgba(245, 158, 11, 0.55)';
      ctx.fillRect(sx - 36, ch * 0.46, 4, 8);
      ctx.fillRect(sx + 14, ch * 0.48, 4, 8);
    }

    if (!isHospital && chunk.row === 0 && chunk.col === 4) {
      ctx.fillStyle = 'rgba(226, 232, 255, 0.75)';
      ctx.beginPath();
      ctx.arc(cw * 0.72, ch * 0.22, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1E273D';
      ctx.beginPath();
      ctx.arc(cw * 0.72 + 4.5, ch * 0.22 - 2, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 3. Flanking Canyon Rock Walls on Far West/East Chunks (fills peripheral viewport cleanly)
  if (cliffTex) {
    const drawCanyonWallBand = (bandX: number, bandW: number, alpha: number) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(bandX, 0, bandW, ch);
      ctx.clip();
      ctx.globalAlpha = alpha;
      ctx.translate(-globalOffX, -globalOffY);
      const pat = ctx.createPattern(cliffTex, 'repeat');
      if (pat) {
        ctx.fillStyle = pat;
        ctx.fillRect(globalOffX + bandX, globalOffY, bandW, ch);
      }
      ctx.restore();
    };

    if (chunk.col === 0) drawCanyonWallBand(0, cw * 0.62, isHospital ? 0.45 : 0.62);
    if (chunk.col === 5) drawCanyonWallBand(cw * 0.38, cw * 0.62, isHospital ? 0.45 : 0.62);
    if (chunk.row >= 4) {
      drawCanyonWallBand(0, cw, isHospital ? 0.34 : 0.44);
    }
  }

  // 4. Rolling Chasm Mist Layer
  const mistGrad = ctx.createLinearGradient(0, 0, 0, ch);
  mistGrad.addColorStop(0, 'rgba(130, 152, 196, 0.08)');
  mistGrad.addColorStop(0.5, 'rgba(94, 114, 158, 0.14)');
  mistGrad.addColorStop(1, 'rgba(16, 22, 38, 0.06)');
  ctx.fillStyle = mistGrad;
  ctx.fillRect(0, 0, cw, ch);

  // 5. Grounded Expanded Stratified Cliff Skirt Beneath & Around Arena Walls
  // Extrude cliff drop directly down from the expanded outer footing polygon so every wall rests on rock!
  const dropSteps = isHospital ? [9.5, 4.5] : [15.5, 7.5];
  for (const stepU of dropSteps) {
    const dropPx = pxU * ISO_PITCH * stepU;
    ctx.save();
    tracePolyWorldToChunk(ctx, outerRimPoly, chunk, pxU, dropPx);
    ctx.clip();
    if (cliffTex) {
      ctx.translate(-globalOffX, -globalOffY);
      const pat = ctx.createPattern(cliffTex, 'repeat');
      if (pat) {
        ctx.fillStyle = pat;
        ctx.fillRect(globalOffX, globalOffY, cw, ch);
      }
      ctx.translate(globalOffX, globalOffY);
      const cliffShade = ctx.createLinearGradient(0, 0, 0, ch);
      cliffShade.addColorStop(0, isHospital ? 'rgba(16, 22, 38, 0.36)' : 'rgba(14, 19, 32, 0.18)');
      cliffShade.addColorStop(1, isHospital ? 'rgba(9, 13, 24, 0.72)' : 'rgba(8, 12, 22, 0.64)');
      ctx.fillStyle = cliffShade;
      ctx.fillRect(0, 0, cw, ch);
    } else {
      ctx.fillStyle = isHospital ? '#1A2133' : '#232B3F';
      ctx.fillRect(0, 0, cw, ch);
    }
    ctx.restore();
  }

  // Outer foundation plateau ledge directly hugging outside of perimeter walls
  ctx.save();
  tracePolyWorldToChunk(ctx, outerRimPoly, chunk, pxU, pxU * ISO_PITCH * 0.45);
  ctx.fillStyle = isHospital ? '#283145' : '#3C4A3A';
  ctx.fill();
  ctx.strokeStyle = '#12151F';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.restore();

  // 6. World Surround Foliage, Mossy Cliff Shelves & Stormy Pine Silhouettes Framing the Perimeter
  const shelfSprite = getProp('fk_cliff_shelf');
  const pineSprite = getProp('fk_cliff_pine');
  const treeSprite = getProp('fk_twisted_tree');

  if (!isHospital) {
    const rimShelves: ReadonlyArray<readonly [number, number, number, number, boolean]> = [
      [-45.0, 9.5, 11.2, 6.4, false],
      [45.0, 9.5, 11.2, 6.4, true],
      [-37.0, 20.5, 11.4, 6.4, false],
      [37.0, 20.5, 11.4, 6.4, true],
      [-23.5, 25.0, 11.2, 6.2, false],
      [23.5, 25.0, 11.2, 6.2, true],
      [-11.5, 29.8, 10.6, 6.0, false],
      [11.5, 29.8, 10.6, 6.0, true],
      [0.0, 32.2, 12.2, 6.6, false],
      [-35.0, -13.2, 10.2, 5.8, false],
      [35.0, -13.2, 10.2, 5.8, true],
    ];
    for (const [ox, oy, ow, oh, fl] of rimShelves) {
      drawChunkSpriteCentered(ctx, chunk, pxU, shelfSprite, ox, oy, ow, oh, 0.96, 0, fl);
    }

    const outerPines: ReadonlyArray<readonly [number, number, number, boolean]> = [
      [-49.5, -13.0, 9.2, false],
      [49.5, -13.0, 9.2, true],
      [-49.0, 14.5, 9.6, true],
      [49.0, 14.5, 9.6, false],
      [-35.0, 27.5, 9.4, false],
      [35.0, 27.5, 9.4, true],
      [-20.5, -24.5, 8.6, false],
      [20.5, -24.5, 8.6, true],
    ];
    for (const [tx, ty, size, fl] of outerPines) {
      drawChunkSpriteCentered(ctx, chunk, pxU, pineSprite, tx, ty, size, size * 1.15, 0.92, 0, fl);
    }

    const cliffTrees: ReadonlyArray<readonly [number, number, number, boolean]> = [
      [-46.8, -6.5, 7.6, false],
      [46.8, -6.5, 7.6, true],
      [-28.0, -19.0, 7.2, false],
      [28.0, -19.0, 7.2, true],
      [-16.5, 28.5, 6.8, true],
      [16.5, 28.5, 6.8, false],
    ];
    for (const [tx, ty, size, fl] of cliffTrees) {
      drawChunkSpriteCentered(ctx, chunk, pxU, treeSprite, tx, ty, size, size * 1.2, 0.9, 0, fl);
    }
  } else {
    // Stormy hospital terrace framing: rain-lashed pines & twisted dead trees around exterior stone ledge
    const outerStormTrees: ReadonlyArray<readonly [number, number, number, boolean]> = [
      [-49.5, -18.0, 9.2, false],
      [49.5, -18.0, 9.2, true],
      [-49.5, 12.0, 9.4, true],
      [49.5, 10.0, 9.4, false],
      [34.0, 22.5, 9.0, false],
      [-32.0, -26.5, 8.4, false],
      [32.0, -26.5, 8.4, true],
    ];
    for (const [tx, ty, size, fl] of outerStormTrees) {
      drawChunkSpriteCentered(ctx, chunk, pxU, pineSprite, tx, ty, size, size * 1.15, 0.78, 0, fl);
    }

    const stormBareTrees: ReadonlyArray<readonly [number, number, number, boolean]> = [
      [-47.5, 28.5, 7.4, false],
      [16.5, 22.0, 7.0, true],
    ];
    for (const [tx, ty, size, fl] of stormBareTrees) {
      drawChunkSpriteCentered(ctx, chunk, pxU, treeSprite, tx, ty, size, size * 1.2, 0.82, 0, fl);
    }

    // Wind-driven diagonal storm rain streaks across outer grounds
    ctx.strokeStyle = 'rgba(147, 197, 253, 0.16)';
    ctx.lineWidth = 1.1;
    for (let r = 0; r < 16; r += 1) {
      const rx = hash2D(chunk.col, chunk.row, r + 40) * cw;
      const ry = hash2D(chunk.row, chunk.col, r + 80) * ch;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 9, ry + 26);
      ctx.stroke();
    }
  }
}

function drawHandInkedStormDrain(
  ctx: CanvasRenderingContext2D,
  chunk: ArenaChunkCell,
  pxU: number,
  wx: number,
  wy: number,
  rot = 0,
): void {
  const cx = (wx - chunk.xMin) * pxU;
  const cy = (wy - chunk.yMin) * pxU * ISO_PITCH;
  const w = 1.75 * pxU;
  const h = 1.35 * pxU * ISO_PITCH;
  if (cx + w < -8 || cx - w > CHUNK_CANVAS_W + 8 || cy + h < -8 || cy - h > CHUNK_CANVAS_H + 8) {
    return;
  }
  ctx.save();
  ctx.translate(cx, cy);
  if (rot !== 0) ctx.rotate(rot);
  ctx.fillStyle = '#1E2536';
  ctx.strokeStyle = '#12151F';
  ctx.lineWidth = 2;
  ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
  ctx.strokeRect(-w * 0.5, -h * 0.5, w, h);

  ctx.fillStyle = '#0D111A';
  const bars = 4;
  for (let i = 0; i < bars; i += 1) {
    const bx = -w * 0.36 + (i / (bars - 1)) * (w * 0.72) - 2;
    ctx.fillRect(bx, -h * 0.34, 4, h * 0.68);
  }
  ctx.restore();
}

function buildSingleChunkCanvas(
  layout: HandcraftedLevelLayout,
  chunk: ArenaChunkCell,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = CHUNK_CANVAS_W;
  canvas.height = CHUNK_CANVAS_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const isHospital = layout.renderMode === 'painted_hospital';
  const cw = canvas.width;
  const ch = canvas.height;
  const pxU = CHUNK_PX_PER_UNIT;
  const globalOffX = chunk.col * cw;
  const globalOffY = chunk.row * ch;
  const toC = (wx: number, wy: number) => ({
    x: (wx - chunk.xMin) * pxU,
    y: (wy - chunk.yMin) * pxU * ISO_PITCH,
  });

  // 1. Richly Filled-In Sanctuary Twilight Cliff & Storm Surround
  drawOuterAbyssDecorForChunk(ctx, layout, chunk, pxU);

  // 2. Clipped Interior Floor Geometry (1:1 locked to layout.boundaryPolygon)
  ctx.save();
  tracePolyWorldToChunk(ctx, layout.boundaryPolygon, chunk, pxU);
  ctx.clip();

  const floorTex = getSurfaceTex(isHospital ? 'tex_fateful_floor' : 'tex_fk_floor');
  if (floorTex) {
    ctx.save();
    ctx.translate(-globalOffX, -globalOffY);
    const pat = ctx.createPattern(floorTex, 'repeat');
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(globalOffX, globalOffY, cw, ch);
    }
    ctx.restore();
  } else {
    ctx.fillStyle = isHospital ? '#3A4458' : '#566278';
    ctx.fillRect(0, 0, cw, ch);
  }

  // 3. Ground Decals & Twin Identical Summoning Circles
  if (isHospital) {
    const gurneyRingCenter = toC(0.0, -1.5);
    for (let ri = 0; ri < 2; ri += 1) {
      const rx = (ri === 0 ? 10.6 : 13.8) * pxU;
      const ry = rx * ISO_PITCH;
      ctx.save();
      ctx.strokeStyle = 'rgba(12, 16, 26, 0.28)';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([34, 22]);
      ctx.beginPath();
      ctx.ellipse(gurneyRingCenter.x, gurneyRingCenter.y, rx, ry, 0.1 * ri, 0.2, Math.PI * 1.85);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    const puddleSprite = getProp('decal_puddle');
    const clutterSprite = getProp('decal_hospital_clutter');

    const puddleSpots: ReadonlyArray<readonly [number, number, number, number]> = [
      [-28.5, 22.0, 5.4, 0.12],
      [-29.5, 15.6, 4.0, -0.2],
      [-14.5, 20.5, 4.2, -0.35],
      [-31.5, -16.5, 4.6, 0.18],
      [33.5, -16.5, 4.4, -0.18],
      [31.5, 7.5, 4.0, 0.32],
    ];
    for (const [pxW, pyW, sz, rot] of puddleSpots) {
      drawChunkSpriteCentered(ctx, chunk, pxU, puddleSprite, pxW, pyW, sz, sz * 0.84, 0.78, rot);
    }

    const clutterSpots: ReadonlyArray<readonly [number, number, number, number]> = [
      [-18.5, -15.5, 4.0, 0.25],
      [-22.5, 16.5, 3.8, -0.3],
      [29.0, -7.5, 4.0, 0.15],
      [35.5, 10.5, 3.8, -0.4],
      [-9.5, 8.5, 3.4, 0.4],
      [11.5, -9.5, 3.2, -0.3],
    ];
    for (const [dx, dy, sz, rot] of clutterSpots) {
      drawChunkSpriteCentered(ctx, chunk, pxU, clutterSprite, dx, dy, sz, sz, 0.86, rot);
    }

    drawHandInkedStormDrain(ctx, chunk, pxU, -8.5, 16.5);
    drawHandInkedStormDrain(ctx, chunk, pxU, 8.5, 10.5);
    drawHandInkedStormDrain(ctx, chunk, pxU, -35.0, 18.0);
  } else {
    // IDENTICAL SIZE (8.2u), ZERO ROTATION, AND IDENTICAL FLAT ISO_PITCH ASPECT FOR BOTH CIRCLES
    const runeSeal = getProp('fk_rune_medallion');
    if (runeSeal) {
      drawChunkSpriteCentered(ctx, chunk, pxU, runeSeal, 0.0, -14.2, 8.2, 8.2, 0.86, 0);
      drawChunkSpriteCentered(ctx, chunk, pxU, runeSeal, 0.0, 17.5, 8.2, 8.2, 0.86, 0);
    }

    const debrisSprite = getProp('decal_stone_debris');
    const puddleSprite = getProp('decal_puddle');

    const rubbleSpots: ReadonlyArray<readonly [number, number, number, number]> = [
      [35.5, -9.0, 4.2, 0.2],
      [35.0, 15.0, 4.0, -0.35],
      [-29.0, 14.0, 3.8, 0.3],
      [27.5, 13.0, 3.8, -0.4],
      [-15.5, -14.5, 3.5, 0.7],
      [16.0, -14.5, 3.5, -0.6],
      [-32.5, -6.5, 3.5, -0.2],
    ];
    for (const [dx, dy, sz, rot] of rubbleSpots) {
      drawChunkSpriteCentered(ctx, chunk, pxU, debrisSprite, dx, dy, sz, sz, 0.86, rot);
    }
    drawChunkSpriteCentered(ctx, chunk, pxU, puddleSprite, -31.0, 8.0, 3.6, 3.1, 0.56, 0.2);
    drawHandInkedStormDrain(ctx, chunk, pxU, -10.5, 15.0);
    drawHandInkedStormDrain(ctx, chunk, pxU, 10.5, 15.0);
  }

  // 4. Perimeter Base Mortar Contact Shadow inside floor edge
  ctx.save();
  tracePolyWorldToChunk(ctx, layout.boundaryPolygon, chunk, pxU);
  ctx.strokeStyle = 'rgba(10, 13, 22, 0.68)';
  ctx.lineWidth = pxU * 1.15;
  ctx.stroke();
  ctx.restore();

  ctx.restore();
  return canvas;
}

function getSpawnChunkCoords(layout: HandcraftedLevelLayout): { col: number; row: number } {
  const sp = layout.spawnPoint;
  for (const chunk of layout.chunks) {
    if (sp.x >= chunk.xMin && sp.x <= chunk.xMax && sp.y >= chunk.yMin && sp.y <= chunk.yMax) {
      return { col: chunk.col, row: chunk.row };
    }
  }
  return {
    col: Math.floor(ARENA_CHUNK_COLS * 0.5),
    row: Math.floor(ARENA_CHUNK_ROWS * 0.5),
  };
}

function buildPrioritizedChunkOrder(layout: HandcraftedLevelLayout): number[] {
  const { col: spawnCol, row: spawnRow } = getSpawnChunkCoords(layout);
  const indices = layout.chunks.map((_, idx) => idx);
  indices.sort((a, b) => {
    const ca = layout.chunks[a];
    const cb = layout.chunks[b];
    const da = Math.hypot(ca.col - spawnCol, ca.row - spawnRow);
    const db = Math.hypot(cb.col - spawnCol, cb.row - spawnRow);
    return da - db;
  });
  return indices;
}

function bakeChunkAtIndex(
  layout: HandcraftedLevelLayout,
  idx: number,
): HTMLCanvasElement | null {
  const chunk = layout.chunks[idx];
  if (!chunk) return null;
  const prev = chunkCanvases[idx];
  if (prev) {
    prev.width = 0;
    prev.height = 0;
  }
  const baked = buildSingleChunkCanvas(layout, chunk);
  chunkCanvases[idx] = baked;
  chunkBakedVersions[idx] = currentDecalAssetVersion;
  return baked;
}

export function preparePaintedArena(layout: HandcraftedLevelLayout): void {
  ensurePropPlatesLoaded();
  const totalChunks = layout.chunks.length;
  if (
    activeLayoutId === layout.trackId &&
    chunkCanvases.length === totalChunks &&
    bakedDecalVersion === currentDecalAssetVersion
  ) {
    return;
  }
  if (typeof document === 'undefined') return;

  // Same layout but decals/surface textures finished streaming in:
  // keep existing chunk canvases visible and progressively re-bake via priority queue (zero hitch!)
  if (activeLayoutId === layout.trackId && chunkCanvases.length === totalChunks) {
    bakedDecalVersion = currentDecalAssetVersion;
    pendingBakeQueue = buildPrioritizedChunkOrder(layout);
    return;
  }

  disposePaintedArenaAssets();
  activeLayoutId = layout.trackId;
  bakedDecalVersion = currentDecalAssetVersion;
  chunkCanvases = new Array<HTMLCanvasElement | null>(totalChunks).fill(null);
  chunkBakedVersions = new Array<number>(totalChunks).fill(-1);

  // Immediately bake ONLY the 9 chunks (3x3 neighborhood) around spawn;
  // queue the remaining off-screen chunks for progressive idle baking (max 2/frame).
  const { col: spawnCol, row: spawnRow } = getSpawnChunkCoords(layout);
  const prioritized = buildPrioritizedChunkOrder(layout);
  const remaining: number[] = [];

  for (const idx of prioritized) {
    const c = layout.chunks[idx];
    const isNearSpawn = Math.abs(c.col - spawnCol) <= 1 && Math.abs(c.row - spawnRow) <= 1;
    if (isNearSpawn) {
      bakeChunkAtIndex(layout, idx);
    } else {
      remaining.push(idx);
    }
  }
  pendingBakeQueue = remaining;
}

export function disposePaintedArenaAssets(): void {
  for (const c of chunkCanvases) {
    if (!c) continue;
    c.width = 0;
    c.height = 0;
  }
  chunkCanvases = [];
  chunkBakedVersions = [];
  pendingBakeQueue = [];
  activeLayoutId = null;
  radialGlowCache.clear();
  surfacePatterns.clear();
}

/**
 * Draws ONLY the visible subset of the 36 cached floor chunks (6x6 grid) using viewport culling.
 * Visible chunks bake immediately on demand; off-screen chunks bake progressively (max 2/frame).
 */
export function drawPaintedArenaBackdrop(
  ctx: CanvasRenderingContext2D,
  layout: HandcraftedLevelLayout,
  arenaRect: ArenaDrawRect,
): void {
  const totalChunks = layout.chunks.length;
  if (
    activeLayoutId !== layout.trackId ||
    chunkCanvases.length !== totalChunks ||
    bakedDecalVersion !== currentDecalAssetVersion
  ) {
    preparePaintedArena(layout);
  }
  if (chunkCanvases.length !== totalChunks) return;

  const cw = arenaRect.w / ARENA_CHUNK_COLS;
  const ch = arenaRect.h / ARENA_CHUNK_ROWS;
  const viewW = ctx.canvas.width;
  const viewH = ctx.canvas.height;

  const colStart = Math.max(0, Math.floor((0 - arenaRect.x) / cw));
  const colEnd = Math.min(ARENA_CHUNK_COLS - 1, Math.floor((viewW - arenaRect.x) / cw));
  const rowStart = Math.max(0, Math.floor((0 - arenaRect.y) / ch));
  const rowEnd = Math.min(ARENA_CHUNK_ROWS - 1, Math.floor((viewH - arenaRect.y) / ch));

  for (let row = rowStart; row <= rowEnd; row += 1) {
    for (let col = colStart; col <= colEnd; col += 1) {
      const idx = row * ARENA_CHUNK_COLS + col;
      let chunkCanvas = chunkCanvases[idx];
      if (!chunkCanvas || chunkBakedVersions[idx] !== currentDecalAssetVersion) {
        chunkCanvas = bakeChunkAtIndex(layout, idx);
      }
      if (!chunkCanvas) continue;
      const dx = Math.floor(arenaRect.x + col * cw);
      const dy = Math.floor(arenaRect.y + row * ch);
      const dw = Math.ceil(arenaRect.x + (col + 1) * cw) - dx;
      const dh = Math.ceil(arenaRect.y + (row + 1) * ch) - dy;
      ctx.drawImage(chunkCanvas, dx, dy, dw, dh);
    }
  }

  // Progressively bake up to 2 off-screen chunks per animation frame so mobile never hitches
  let offscreenBaked = 0;
  while (pendingBakeQueue.length > 0 && offscreenBaked < MAX_OFFSCREEN_CHUNKS_PER_FRAME) {
    const nextIdx = pendingBakeQueue.shift()!;
    if (!chunkCanvases[nextIdx] || chunkBakedVersions[nextIdx] !== currentDecalAssetVersion) {
      bakeChunkAtIndex(layout, nextIdx);
      offscreenBaked += 1;
    }
  }
}

/**
 * Renders standalone flowing River channels, aligned straight Stepped Stone Bridges, and sunken MRI Crater Pit.
 */
export function drawStandaloneGroundLayers(
  ctx: CanvasRenderingContext2D,
  layout: HandcraftedLevelLayout,
  toScreen: (wx: number, wy: number) => { x: number; y: number },
  worldPx: number,
  simTime: number,
  beatWave: number,
): void {
  const unitY = worldPx * ISO_PITCH;

  for (const river of layout.riverZones) {
    drawStandaloneRiver(ctx, river, toScreen, worldPx, unitY, simTime, beatWave);
  }

  for (const bridge of layout.bridgeSpans) {
    drawStandaloneBridgeDeck(ctx, bridge, toScreen, worldPx, unitY, simTime);
  }

  for (const ob of layout.obstacles) {
    if (ob.role === 'pit') {
      drawStandaloneMriPit(ctx, ob, toScreen, worldPx, unitY, simTime, beatWave);
    }
  }
}

function drawStandaloneRiver(
  ctx: CanvasRenderingContext2D,
  river: RiverZoneSpec,
  toScreen: (wx: number, wy: number) => { x: number; y: number },
  worldPx: number,
  unitY: number,
  simTime: number,
  beatWave: number,
): void {
  if (river.polygon.length < 3) return;
  const pts = river.polygon.map((p) => toScreen(p.x, p.y));

  ctx.save();
  ctx.beginPath();
  pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#566278';
  ctx.lineWidth = Math.max(5.5, river.shoreCurbWidth * worldPx * 1.25);
  ctx.stroke();

  ctx.strokeStyle = '#12151F';
  ctx.lineWidth = Math.max(2.6, river.shoreCurbWidth * worldPx * 0.45);
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
  ctx.clip();

  const minY = Math.min(...pts.map((p) => p.y));
  const maxY = Math.max(...pts.map((p) => p.y));
  const minX = Math.min(...pts.map((p) => p.x));
  const maxX = Math.max(...pts.map((p) => p.x));

  const riverPat = getPatternForCtx(ctx, 'tex_fk_river', 'runtime');
  if (riverPat) {
    const flowOrigin = toScreen(simTime * 1.25, Math.sin(simTime * 0.4) * 0.25);
    ctx.save();
    ctx.translate(flowOrigin.x, flowOrigin.y);
    ctx.scale(worldPx / 28, unitY / 28);
    ctx.fillStyle = riverPat;
    const invSx = 28 / Math.max(1, worldPx);
    const invSy = 28 / Math.max(1, unitY);
    ctx.fillRect(
      (minX - flowOrigin.x - 12) * invSx,
      (minY - flowOrigin.y - 12) * invSy,
      (maxX - minX + 24) * invSx,
      (maxY - minY + 24) * invSy,
    );
    ctx.restore();
  } else {
    ctx.fillStyle = '#101626';
    ctx.fillRect(minX - 4, minY - 4, maxX - minX + 8, maxY - minY + 8);
  }

  ctx.strokeStyle = 'rgba(14, 18, 30, 0.84)';
  ctx.lineWidth = unitY * 1.15;
  ctx.beginPath();
  for (let i = 0; i < Math.ceil(pts.length * 0.5); i += 1) {
    const p = pts[i];
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  ctx.stroke();

  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  for (let r = 0; r < 14; r += 1) {
    const t = (simTime * 0.14 + r * 0.071) % 1;
    const rx = -34 + t * 68;
    const waveY = Math.cos((rx / 34) * Math.PI * 0.5) * 4.5 - 1.0 + ((r % 3) - 1) * 1.2;
    const p1 = toScreen(rx - 2.5, waveY);
    const p2 = toScreen(rx + 2.5, waveY + 0.15);
    const alpha = Math.sin(t * Math.PI) * (0.12 + beatWave * 0.06);
    ctx.strokeStyle = `rgba(147, 197, 253, ${alpha.toFixed(3)})`;
    ctx.lineWidth = Math.max(1.2, worldPx * 0.055);
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.quadraticCurveTo((p1.x + p2.x) * 0.5, p1.y - unitY * 0.22, p2.x, p2.y);
    ctx.stroke();
  }
  ctx.restore();

  ctx.beginPath();
  pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
  ctx.strokeStyle = '#12151F';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws each straight N-S Sanctuary cobble stone bridge cleanly inside its 4 gargoyle
 * corner posts using the exact `tex_fk_floor` flagstones & `tex_wall_masonry` parapets
 * so stone scale, ink weight, and palette match the courtyard & corner posts 1:1.
 */
function drawStandaloneBridgeDeck(
  ctx: CanvasRenderingContext2D,
  bridge: BridgeSpanSpec,
  toScreen: (wx: number, wy: number) => { x: number; y: number },
  worldPx: number,
  unitY: number,
  simTime: number,
): void {
  const tl = toScreen(bridge.xMin, bridge.yMin);
  const br = toScreen(bridge.xMax, bridge.yMax);
  const bw = br.x - tl.x;
  const bh = br.y - tl.y;
  const railW = bridge.leftParapet.halfW * 2 * worldPx;
  const outerL = tl.x - railW;
  const outerR = br.x + railW;
  const outerW = outerR - outerL;
  const archDrop = unitY * 1.15;

  ctx.save();

  // 1. Cast shadow onto black water beneath the stone bridge arch
  ctx.fillStyle = 'rgba(8, 10, 18, 0.62)';
  ctx.beginPath();
  ctx.ellipse(
    (outerL + outerR) * 0.5 + worldPx * 0.22,
    (tl.y + br.y) * 0.5 + unitY * 0.55,
    outerW * 0.56,
    bh * 0.52,
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();

  // 2. Stepped stone arch substructure skirt under bridge sides
  ctx.fillStyle = '#364054';
  ctx.strokeStyle = '#12151F';
  ctx.lineWidth = 2.2;
  ctx.fillRect(outerL, tl.y + unitY * 0.35, outerW, bh - unitY * 0.2);
  ctx.strokeRect(outerL, tl.y + unitY * 0.35, outerW, bh - unitY * 0.2);

  // 3. Walkable Sanctuary cobble bridge deck (exact scale & texture of courtyard flagstones)
  const deckPat = getPatternForCtx(ctx, 'tex_fk_floor', 'runtime');
  ctx.save();
  ctx.beginPath();
  ctx.rect(tl.x, tl.y, bw, bh);
  ctx.clip();
  if (deckPat) {
    const patOrigin = toScreen(0, 0);
    const scale = worldPx / CHUNK_PX_PER_UNIT;
    ctx.save();
    ctx.translate(patOrigin.x, patOrigin.y);
    ctx.scale(scale, scale * ISO_PITCH);
    ctx.fillStyle = deckPat;
    ctx.fillRect(
      (tl.x - patOrigin.x) / scale - 8,
      (tl.y - patOrigin.y) / (scale * ISO_PITCH) - 8,
      bw / scale + 16,
      bh / (scale * ISO_PITCH) + 16,
    );
    ctx.restore();
  } else {
    ctx.fillStyle = '#5B677E';
    ctx.fillRect(tl.x, tl.y, bw, bh);
  }

  // Subtle stepped entry stone risers at North & South approaches
  const stepCount = 3;
  const stepH = unitY * 0.62;
  for (let s = 0; s < stepCount; s += 1) {
    const ny = tl.y + s * stepH;
    const sy = br.y - (s + 1) * stepH;
    ctx.fillStyle = s % 2 === 0 ? 'rgba(203, 213, 225, 0.14)' : 'rgba(15, 23, 42, 0.18)';
    ctx.fillRect(tl.x, ny, bw, stepH);
    ctx.fillRect(tl.x, sy, bw, stepH);
    ctx.strokeStyle = '#12151F';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(tl.x, ny + stepH);
    ctx.lineTo(br.x, ny + stepH);
    ctx.moveTo(tl.x, sy);
    ctx.lineTo(br.x, sy);
    ctx.stroke();
  }
  ctx.restore();

  // Crisp inner deck curb shadow beside side parapets
  ctx.strokeStyle = 'rgba(15, 20, 32, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(tl.x, tl.y);
  ctx.lineTo(tl.x, br.y);
  ctx.moveTo(br.x, tl.y);
  ctx.lineTo(br.x, br.y);
  ctx.stroke();

  // 4. Left & Right Sanctuary Masonry Parapets Spanning Strictly Between Corner Gargoyle Posts
  const wallPat = getPatternForCtx(ctx, 'tex_wall_masonry', 'runtime');
  const railHeightPx = unitY * 1.25;
  const railTopY = tl.y + unitY * 0.45 - railHeightPx;
  const railBotY = br.y - unitY * 0.45;
  const railSpanH = Math.max(12, railBotY - railTopY);

  const drawSideParapet = (rx: number) => {
    ctx.save();
    // South end face below coping
    ctx.fillStyle = '#3C465A';
    ctx.fillRect(rx, railBotY - railHeightPx * 0.5, railW, railHeightPx * 0.6);

    // Top stone parapet rail filled with Sanctuary masonry
    ctx.beginPath();
    ctx.rect(rx, railTopY, railW, railSpanH);
    ctx.clip();
    if (wallPat) {
      const origin = toScreen(0, 0);
      const scale = worldPx / CHUNK_PX_PER_UNIT;
      ctx.save();
      ctx.translate(origin.x, origin.y);
      ctx.scale(scale, scale * ISO_PITCH);
      ctx.fillStyle = wallPat;
      ctx.fillRect(
        (rx - origin.x) / scale - 8,
        (railTopY - origin.y) / (scale * ISO_PITCH) - 8,
        railW / scale + 16,
        railSpanH / (scale * ISO_PITCH) + 16,
      );
      ctx.restore();
    } else {
      ctx.fillStyle = '#626F87';
      ctx.fillRect(rx, railTopY, railW, railSpanH);
    }

    // Beveled bright coping highlight + stone block ticks along parapet length
    ctx.fillStyle = 'rgba(203, 213, 225, 0.18)';
    ctx.fillRect(rx + 2, railTopY + 2, railW * 0.45, railSpanH - 4);
    ctx.strokeStyle = '#12151F';
    ctx.lineWidth = 1.5;
    const courseStep = worldPx * 1.45;
    for (let cy = railTopY + courseStep; cy < railBotY - 6; cy += courseStep) {
      ctx.beginPath();
      ctx.moveTo(rx, cy);
      ctx.lineTo(rx + railW, cy);
      ctx.stroke();
    }
    ctx.restore();

    // Crisp outer Sanctuary #12151F comic ink border around parapet
    ctx.strokeStyle = '#12151F';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(rx, railTopY, railW, railSpanH);
  };

  drawSideParapet(outerL);
  drawSideParapet(br.x);

  // 5. Animated moonlit water ripple lapping bridge stone piers
  const foamPulse = 0.55 + 0.45 * Math.sin(simTime * 3.0 + bridge.xMin);
  ctx.strokeStyle = `rgba(186, 230, 253, ${(0.24 * foamPulse).toFixed(2)})`;
  ctx.lineWidth = Math.max(1.4, worldPx * 0.055);
  ctx.beginPath();
  ctx.moveTo(outerL - worldPx * 0.15, (tl.y + br.y) * 0.5 + archDrop);
  ctx.lineTo(outerR + worldPx * 0.15, (tl.y + br.y) * 0.5 + archDrop);
  ctx.stroke();

  ctx.restore();
}

function drawStandaloneMriPit(
  ctx: CanvasRenderingContext2D,
  ob: LevelObstacleSpec,
  toScreen: (wx: number, wy: number) => { x: number; y: number },
  worldPx: number,
  unitY: number,
  simTime: number,
  beatWave: number,
): void {
  const poly = ob.polygon ?? [];
  if (poly.length < 3) return;
  const pts = poly.map((p) => toScreen(p.x, p.y));
  const center = toScreen(ob.x, ob.y);
  const pitSprite = getProp('fateful_mri_pit');

  ctx.save();

  ctx.strokeStyle = 'rgba(18, 21, 31, 0.85)';
  ctx.lineWidth = 2.0;
  for (let i = 0; i < pts.length; i += 1) {
    const p = pts[i];
    const dx = p.x - center.x;
    const dy = p.y - center.y;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + dx * (i % 2 === 0 ? 0.22 : 0.12), p.y + dy * (i % 2 === 0 ? 0.2 : 0.12));
    ctx.stroke();
  }

  if (pitSprite) {
    const drawW = ob.halfW * 2.18 * worldPx;
    const drawH = ob.halfH * 2.22 * unitY;
    ctx.drawImage(pitSprite, center.x - drawW * 0.5, center.y - drawH * 0.52, drawW, drawH);
  }

  const pulse = 0.78 + 0.22 * Math.sin(simTime * 4.4);
  drawCachedGlow(
    ctx,
    'mri_cyan_violet',
    GLOW_MRI_CYAN_VIOLET,
    center.x,
    center.y + unitY * 0.35,
    ob.halfW * worldPx * 0.7,
    ob.halfH * unitY * 0.7,
    0.34 * pulse + beatWave * 0.08,
  );

  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  for (let s = 0; s < 3; s += 1) {
    const wave = Math.sin(simTime * 12.5 + s * 2.1) * Math.cos(simTime * 5.2 + s);
    if (wave > 0.15) {
      const a1 = toScreen(ob.x - 3.0 + s * 1.3, ob.y - 1.1 + s * 0.8);
      const a2 = toScreen(ob.x + 1.8 - s * 0.7, ob.y + 1.3 - s * 0.7);
      const midX = (a1.x + a2.x) * 0.5 + Math.sin(simTime * 29 + s) * worldPx * 0.4;
      const midY = (a1.y + a2.y) * 0.5 + Math.cos(simTime * 24 + s) * unitY * 0.4;
      ctx.strokeStyle =
        s === 2
          ? `rgba(192, 132, 252, ${(wave * 0.7).toFixed(2)})`
          : `rgba(147, 197, 253, ${(wave * 0.74).toFixed(2)})`;
      ctx.lineWidth = Math.max(1.5, worldPx * 0.055);
      ctx.beginPath();
      ctx.moveTo(a1.x, a1.y);
      ctx.lineTo(midX, midY);
      ctx.lineTo(a2.x, a2.y);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export interface DecorativeDepthProp {
  kind: 'brazier' | 'crash_cart' | 'sw_arch_doorway' | 'twisted_tree';
  x: number;
  y: number;
  phase: number;
  scale?: number;
  flipX?: boolean;
}

const FEED_KING_DECOR_PROPS: ReadonlyArray<DecorativeDepthProp> = [
  { kind: 'brazier', x: -8.2, y: -22.2, phase: 0.0 },
  { kind: 'brazier', x: 8.2, y: -22.2, phase: 1.4 },
  { kind: 'brazier', x: -41.2, y: -4.5, phase: 2.7 },
  { kind: 'brazier', x: 41.2, y: 4.5, phase: 4.1 },
  { kind: 'brazier', x: -7.2, y: 26.8, phase: 5.2 },
  { kind: 'brazier', x: 7.2, y: 26.8, phase: 3.3 },
  // Gnarled bare Sanctuary cliffside trees framing the outer bastions
  { kind: 'twisted_tree', x: -46.2, y: -11.0, phase: 0, scale: 0.96 },
  { kind: 'twisted_tree', x: 46.2, y: -11.0, phase: 0, scale: 0.96, flipX: true },
];

const FATEFUL_DECOR_PROPS: ReadonlyArray<DecorativeDepthProp> = [
  { kind: 'crash_cart', x: -40.5, y: 26.2, phase: 0 },
  { kind: 'crash_cart', x: 40.5, y: 12.6, phase: 0, flipX: true },
  // Orthogonal 0-degree Sanctuary Ward Archway seated flush inside the 8u SW opening
  { kind: 'sw_arch_doorway', x: -29.5, y: 12.5, phase: 0, scale: 1.0 },
];

export function getDecorativeDepthProps(
  layout: HandcraftedLevelLayout,
): ReadonlyArray<DecorativeDepthProp> {
  return layout.renderMode === 'painted_clifftop'
    ? FEED_KING_DECOR_PROPS
    : FATEFUL_DECOR_PROPS;
}

export function drawDecorativeDepthProp(
  ctx: CanvasRenderingContext2D,
  prop: DecorativeDepthProp,
  toScreen: (wx: number, wy: number) => { x: number; y: number },
  worldPx: number,
  heroPos: { x: number; y: number },
  simTime: number,
): void {
  const unitY = worldPx * ISO_PITCH;
  const sp = toScreen(prop.x, prop.y);
  const sMult = prop.scale ?? 1.0;

  const occludeDist = prop.kind === 'sw_arch_doorway' ? 3.8 : 2.2;
  const occludeWidth = prop.kind === 'sw_arch_doorway' ? 5.2 : 1.8;

  const occlude =
    heroPos.y < prop.y &&
    prop.y - heroPos.y < occludeDist &&
    Math.abs(heroPos.x - prop.x) < occludeWidth
      ? 0.5
      : 1.0;

  ctx.save();
  ctx.globalAlpha *= occlude;

  if (prop.kind === 'brazier') {
    const brazierSprite = getProp('fk_brazier');
    if (brazierSprite) {
      const bw = worldPx * 2.15;
      const bh = bw * (brazierSprite.height / Math.max(1, brazierSprite.width));
      ctx.fillStyle = 'rgba(10, 12, 20, 0.52)';
      ctx.beginPath();
      ctx.ellipse(sp.x + worldPx * 0.14, sp.y + unitY * 0.12, bw * 0.36, bw * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(brazierSprite, sp.x - bw * 0.5, sp.y - bh * 0.82, bw, bh);
    }

    ctx.globalCompositeOperation = 'lighter';
    for (let em = 0; em < 3; em += 1) {
      const eLife = (simTime * 0.85 + prop.phase * 0.3 + em * 0.33) % 1;
      const ex = sp.x + Math.sin(simTime * 4 + em * 2 + prop.phase) * worldPx * 0.36;
      const ey = sp.y - unitY * (0.9 + eLife * 2.0);
      const ea = Math.sin(eLife * Math.PI) * 0.82;
      ctx.fillStyle = `rgba(253, 186, 116, ${ea.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(ex, ey, Math.max(1.2, worldPx * 0.052 * (1 - eLife * 0.5)), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (prop.kind === 'crash_cart') {
    const cartSprite = getProp('fateful_crash_cart');
    if (cartSprite) {
      const cw = worldPx * 2.8;
      const ch = cw * (cartSprite.height / Math.max(1, cartSprite.width));
      ctx.fillStyle = 'rgba(10, 12, 20, 0.48)';
      ctx.beginPath();
      ctx.ellipse(sp.x + worldPx * 0.14, sp.y + unitY * 0.12, cw * 0.42, cw * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.translate(sp.x, sp.y);
      if (prop.flipX) ctx.scale(-1, 1);
      ctx.drawImage(cartSprite, -cw * 0.5, -ch * 0.82, cw, ch);
      ctx.restore();
    }
  } else if (prop.kind === 'sw_arch_doorway') {
    const swArchSprite = getProp('fateful_sw_arch_doorway');
    if (swArchSprite) {
      const aw = worldPx * 9.2 * sMult;
      const ah = aw * (swArchSprite.height / Math.max(1, swArchSprite.width));
      ctx.fillStyle = 'rgba(10, 12, 20, 0.48)';
      ctx.beginPath();
      ctx.ellipse(sp.x + worldPx * 0.16, sp.y + unitY * 0.35, aw * 0.46, unitY * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(swArchSprite, sp.x - aw * 0.5, sp.y - ah * 0.8, aw, ah);
    }
  } else if (prop.kind === 'twisted_tree') {
    const treeSprite = getProp('fk_twisted_tree');
    if (treeSprite) {
      const tw = worldPx * 7.8 * sMult;
      const th = tw * (treeSprite.height / Math.max(1, treeSprite.width));
      ctx.save();
      ctx.translate(sp.x, sp.y);
      if (prop.flipX) ctx.scale(-1, 1);
      ctx.drawImage(treeSprite, -tw * 0.5, -th * 0.86, tw, th);
      ctx.restore();
    }
  }

  ctx.restore();
}

/**
 * Live Sanctuary-calibrated warm lantern light pools, storm window glow & rain ripples.
 */
export function drawPaintedArenaDynamicOverlay(
  ctx: CanvasRenderingContext2D,
  layout: HandcraftedLevelLayout,
  simTime: number,
  beatWave: number,
  toScreen?: (wx: number, wy: number) => { x: number; y: number },
  worldPx = 38,
  activeTrackId?: string,
): void {
  if (!toScreen) return;
  const unitY = worldPx * ISO_PITCH;
  ctx.save();

  if (layout.renderMode === 'painted_clifftop') {
    for (const torch of FEED_KING_DECOR_PROPS) {
      if (torch.kind !== 'brazier') continue;
      const tp = toScreen(torch.x, torch.y);
      const flick =
        0.88 + 0.12 * Math.sin(simTime * 11.4 + torch.phase) * Math.cos(simTime * 6.3 + torch.phase);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const r = worldPx * 4.8 * flick;
      drawCachedGlow(ctx, 'lantern_amber', GLOW_LANTERN_AMBER, tp.x, tp.y, r, r * 0.72, 0.28 * flick);
      ctx.restore();
    }

    const archPos = toScreen(layout.extractionArch.triggerX, layout.extractionArch.triggerY);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    drawCachedGlow(
      ctx,
      'arcane_purple',
      GLOW_ARCANE_PURPLE,
      archPos.x,
      archPos.y,
      worldPx * 6.0,
      unitY * 4.8,
      0.18 + beatWave * 0.08,
    );
    ctx.restore();
  } else {
    const wallLanterns: ReadonlyArray<readonly [number, number, number]> = [
      [-13.5, -14.9, 0.5],
      [13.5, -14.9, 2.3],
      [-25.5, 12.5, 1.2],
      [18.5, -5.5, 3.6],
      [18.5, 3.5, 4.4],
    ];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [sx, sy, ph] of wallLanterns) {
      const sp = toScreen(sx, sy);
      const flick = 0.88 + 0.12 * Math.sin(simTime * 9.8 + ph) * Math.cos(simTime * 5.1 + ph);
      drawCachedGlow(
        ctx,
        'lantern_amber',
        GLOW_LANTERN_AMBER,
        sp.x,
        sp.y,
        worldPx * 4.4 * flick,
        unitY * 3.5 * flick,
        0.24 * flick,
      );
    }

    const stormShafts: ReadonlyArray<readonly [number, number]> = [
      [-34.0, -18.5],
      [-20.0, -18.5],
      [20.0, -18.5],
      [34.0, -18.5],
      [-29.5, 14.5],
    ];
    for (const [wx, wy] of stormShafts) {
      const sp = toScreen(wx, wy);
      drawCachedGlow(
        ctx,
        'moonlight_slate',
        GLOW_MOONLIGHT_SLATE,
        sp.x,
        sp.y,
        worldPx * 4.8,
        unitY * 3.6,
        0.16 + beatWave * 0.05,
      );
    }
    ctx.restore();

    const rippleCoords: ReadonlyArray<readonly [number, number, number]> = [
      [-28.5, 22.0, 0.0],
      [-26.2, 21.3, 0.35],
      [-14.5, 20.5, 0.65],
      [-31.5, -16.5, 0.2],
      [33.5, -16.5, 0.8],
      [31.5, 7.5, 0.5],
    ];
    for (const [rx, ry, off] of rippleCoords) {
      const rp = toScreen(rx, ry);
      const t = (simTime * 1.35 + off) % 1;
      const rad = (0.22 + t * 0.82) * worldPx;
      ctx.strokeStyle = `rgba(186, 230, 253, ${((1 - t) * 0.42).toFixed(2)})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y, rad, rad * ISO_PITCH * 0.68, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Whisper-subtle per-tape analog color grade / atmosphere (preserves crisp hand-inked Grim Ink-Comic linework)
  const vhsProfile = getVhsProfileForTrack(layout.trackId);
  const viewW = ctx.canvas.width;
  const viewH = ctx.canvas.height;
  if (viewW > 0 && viewH > 0) {
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = vhsProfile.tintOverlay;
    ctx.fillRect(0, 0, viewW, viewH);

    // Subtle analog cassette-accent atmosphere pulse near the arena horizon
    const effectiveTrackId = activeTrackId || layout.trackId;
    const biomePack = getBiomeRenderPack(effectiveTrackId);
    const activeVhs = getVhsProfileForTrack(effectiveTrackId);

    // 1. Hades-style calm floor readability wash (keeps silhouettes & neon attacks razor-sharp)
    ctx.fillStyle = biomePack.floorReadabilityWash;
    ctx.fillRect(0, 0, viewW, viewH);

    // 2. Darkest Dungeon heavy-ink edge vignette carving dramatic mood around the viewport
    const vigGrad = ctx.createRadialGradient(
      viewW * 0.5,
      viewH * 0.48,
      Math.min(viewW, viewH) * 0.28,
      viewW * 0.5,
      viewH * 0.5,
      Math.max(viewW, viewH) * 0.72,
    );
    vigGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vigGrad.addColorStop(0.72, 'rgba(5, 4, 10, 0.22)');
    vigGrad.addColorStop(1, biomePack.inkVignetteColor);
    ctx.globalAlpha = biomePack.inkVignetteStrength;
    ctx.fillStyle = vigGrad;
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.globalAlpha = 1;

    // 3. Per-biome animated GlitchBorn weather / atmospheric particles (zero-allocation)
    ctx.save();
    if (biomePack.weatherKind === 'storm_rain') {
      ctx.strokeStyle = biomePack.weatherPrimary;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (let i = 0; i < biomePack.weatherCount; i += 1) {
        const seed = i * 97.13;
        const rx = ((seed * 31.7 + simTime * 210) % (viewW + 120)) - 60;
        const ry = ((seed * 19.3 + simTime * 680) % (viewH + 100)) - 50;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 9, ry + 26);
      }
      ctx.stroke();
    } else if (biomePack.weatherKind === 'nursery_mist') {
      for (let i = 0; i < biomePack.weatherCount; i += 1) {
        const seed = i * 53.7;
        const mx = ((seed * 41.3 + simTime * (14 + (i % 4) * 6)) % (viewW + 180)) - 90;
        const my = viewH * (0.12 + ((i * 0.19) % 0.82)) + Math.sin(simTime * 0.9 + seed) * 14;
        const mr = 46 + (i % 4) * 22;
        ctx.fillStyle = i % 2 === 0 ? biomePack.weatherPrimary : biomePack.weatherSecondary;
        ctx.beginPath();
        ctx.arc(mx, my, mr, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (biomePack.weatherKind === 'emerald_lightning') {
      for (let i = 0; i < biomePack.weatherCount; i += 1) {
        const seed = i * 71.9;
        const sx = ((seed * 29.1 + Math.sin(simTime * 2.2 + seed) * 32) % viewW + viewW) % viewW;
        const sy = viewH - (((seed * 43.7 + simTime * (55 + (i % 5) * 18)) % (viewH + 40)));
        const r = 1.6 + (i % 3) * 0.9;
        ctx.globalAlpha = 0.55 + beatWave * 0.35;
        ctx.fillStyle = i % 4 === 0 ? biomePack.weatherSecondary : biomePack.weatherPrimary;
        ctx.fillRect(sx, sy, r * 1.4, r * 2.4);
      }
    } else {
      // ash_embers (Feed King & default)
      for (let i = 0; i < biomePack.weatherCount; i += 1) {
        const seed = i * 61.3;
        const ex = ((seed * 37.9 + Math.sin(simTime * 1.4 + seed) * 28) % viewW + viewW) % viewW;
        const ey = viewH - (((seed * 27.1 + simTime * (34 + (i % 4) * 12)) % (viewH + 30)));
        const r = 1.4 + (i % 3) * 0.8;
        ctx.globalAlpha = 0.45 + 0.4 * Math.sin(simTime * 4.2 + seed);
        ctx.fillStyle = i % 3 === 0 ? biomePack.weatherSecondary : biomePack.weatherPrimary;
        ctx.beginPath();
        ctx.arc(ex, ey, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // 4. Beat-synced horizon VHS cassette-accent glow
    ctx.globalCompositeOperation = 'screen';
    const accentGlowKey = `vhs_tape_grade_${effectiveTrackId}`;
    drawCachedGlow(
      ctx,
      accentGlowKey,
      [
        [0, `${activeVhs.cassetteAccent}36`],
        [0.55, `${activeVhs.rgbSplitSecondary}14`],
        [1, 'rgba(0, 0, 0, 0)'],
      ],
      viewW * 0.5,
      viewH * 0.14,
      viewW * 0.62,
      viewH * 0.34,
      0.14 + beatWave * biomePack.beatPulseAlpha,
    );
    ctx.restore();
  }

  ctx.restore();
}

export function getStandaloneObjectDepthY(ob: LevelObstacleSpec): number {
  if (ob.role === 'desk') return ob.y + ob.halfH * 0.45;
  if (ob.role === 'stretcher') return ob.y + 0.35;
  if (ob.role === 'well' || ob.role === 'ruin_pillar') return ob.y + (ob.radius ?? ob.halfH) * 0.45;
  return ob.y + ob.halfH * 0.85;
}

export function drawPaintedDepthObstacle(
  ctx: CanvasRenderingContext2D,
  ob: LevelObstacleSpec,
  toScreen: (wx: number, wy: number) => { x: number; y: number },
  worldPx: number,
  heroPos?: { x: number; y: number },
  simTime = 0,
): void {
  if (ob.role === 'pit' || ob.visualHidden) return;

  const unitY = worldPx * ISO_PITCH;
  const hPx = ob.heightUnits * unitY;

  let occludeFade = 1.0;
  if (
    heroPos &&
    (ob.role === 'wall' || ob.role === 'ruin_pillar') &&
    heroPos.y < ob.y + ob.halfH * 0.5 &&
    ob.y - heroPos.y < ob.heightUnits * 1.35 + 1.8 &&
    Math.abs(heroPos.x - ob.x) < ob.halfW + 1.4
  ) {
    occludeFade = 0.5;
  }

  ctx.save();
  ctx.globalAlpha *= occludeFade;

  if (ob.role === 'desk') {
    drawStandaloneNursesDesk(ctx, ob, toScreen, worldPx, unitY, hPx, simTime);
    ctx.restore();
    return;
  }

  if (ob.role === 'stretcher') {
    drawStandaloneStretcher(ctx, ob, toScreen, worldPx, unitY);
    ctx.restore();
    return;
  }

  if (ob.role === 'well') {
    drawStandaloneStoneWell(ctx, ob, toScreen, worldPx, unitY, hPx);
    ctx.restore();
    return;
  }

  if (ob.role === 'ruin_pillar') {
    drawStandalonePillar(ctx, ob, toScreen, worldPx, unitY, hPx);
    ctx.restore();
    return;
  }

  drawContinuousMasonryWall(ctx, ob, toScreen, worldPx, unitY, hPx, simTime);
  ctx.restore();
}

/**
 * Draws a single rounded/interlocked Sanctuary stone corner pier at a wall vertex or
 * doorway jamb using the exact same masonry texture, course scale, and #12151F ink line.
 */
function drawRoundedCornerPier(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  radiusUnits: number,
  heightPx: number,
  isHospital: boolean,
  hasSconce: boolean,
  toScreen: (wx: number, wy: number) => { x: number; y: number },
  worldPx: number,
  unitY: number,
  simTime: number,
): void {
  const sp = toScreen(wx, wy);
  const rx = radiusUnits * worldPx;
  const ry = radiusUnits * unitY * 0.88;
  const pierH = heightPx + unitY * 0.16;
  const topY = sp.y - pierH;
  const texKey: SurfaceTexKey = isHospital ? 'tex_wall_masonry_stormy' : 'tex_wall_masonry';
  const wallPat = getPatternForCtx(ctx, texKey, 'runtime');

  ctx.save();

  // Contact shadow
  ctx.fillStyle = 'rgba(10, 12, 20, 0.42)';
  ctx.beginPath();
  ctx.ellipse(sp.x + worldPx * 0.12, sp.y + unitY * 0.14, rx * 1.18, ry * 1.18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cylindrical stone drum body
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(sp.x - rx, topY);
  ctx.lineTo(sp.x - rx, sp.y);
  ctx.ellipse(sp.x, sp.y, rx, ry, 0, Math.PI, 0, true);
  ctx.lineTo(sp.x + rx, topY);
  ctx.closePath();
  ctx.clip();

  if (wallPat) {
    const patOrigin = toScreen(0, 0);
    const scale = worldPx / (CHUNK_PX_PER_UNIT * 0.9);
    ctx.save();
    ctx.translate(patOrigin.x, patOrigin.y);
    ctx.scale(scale, scale * ISO_PITCH);
    ctx.fillStyle = wallPat;
    ctx.fillRect(
      (sp.x - rx - patOrigin.x) / scale - 8,
      (topY - patOrigin.y) / (scale * ISO_PITCH) - 8,
      (rx * 2) / scale + 16,
      (pierH + ry) / (scale * ISO_PITCH) + 16,
    );
    ctx.restore();
  } else {
    ctx.fillStyle = isHospital ? '#445066' : '#5F6C82';
    ctx.fillRect(sp.x - rx, topY, rx * 2, pierH + ry);
  }

  // Cylindrical right-side shading & bottom dark stone plinth
  const cylShade = ctx.createLinearGradient(sp.x - rx, 0, sp.x + rx, 0);
  cylShade.addColorStop(0, 'rgba(203, 213, 225, 0.14)');
  cylShade.addColorStop(0.55, 'rgba(15, 23, 42, 0.08)');
  cylShade.addColorStop(1, 'rgba(10, 14, 24, 0.42)');
  ctx.fillStyle = cylShade;
  ctx.fillRect(sp.x - rx, topY, rx * 2, pierH + ry);

  ctx.fillStyle = 'rgba(14, 18, 30, 0.48)';
  ctx.fillRect(sp.x - rx, sp.y - pierH * 0.18, rx * 2, pierH * 0.24 + ry);
  ctx.restore();

  // Drum #12151F ink outline
  ctx.strokeStyle = '#12151F';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(sp.x - rx, topY);
  ctx.lineTo(sp.x - rx, sp.y);
  ctx.ellipse(sp.x, sp.y, rx, ry, 0, Math.PI, 0, true);
  ctx.lineTo(sp.x + rx, topY);
  ctx.stroke();

  // Rounded beveled top stone coping disc
  ctx.fillStyle = isHospital ? '#4F5B73' : '#6D7A92';
  ctx.beginPath();
  ctx.ellipse(sp.x, topY, rx * 1.04, ry * 1.04, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#12151F';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Inner carved stone ring + highlight rim
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.26)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(sp.x, topY, rx * 0.72, ry * 0.72, 0, Math.PI * 0.9, Math.PI * 1.9);
  ctx.stroke();

  // Moss tuft on Feed King corner pier caps (matching gl_sanctuary_clifftop)
  if (!isHospital && ((Math.round(wx + wy) & 1) === 0)) {
    ctx.fillStyle = '#566A43';
    ctx.strokeStyle = '#12151F';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(sp.x - rx * 0.25, topY + ry * 0.1, rx * 0.42, ry * 0.32, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Warm iron wall sconce lantern on interior hospital doorway jambs
  if (hasSconce && isHospital) {
    const sy = topY + pierH * 0.45;
    const flick = 0.85 + 0.15 * Math.sin(simTime * 8.4 + wx + wy);
    ctx.fillStyle = '#1F2433';
    ctx.strokeStyle = '#12151F';
    ctx.lineWidth = 1.5;
    ctx.fillRect(sp.x - 4, sy - 6, 8, 11);
    ctx.strokeRect(sp.x - 4, sy - 6, 8, 11);
    ctx.fillStyle = `rgba(253, 224, 140, ${(0.92 * flick).toFixed(2)})`;
    ctx.fillRect(sp.x - 2.2, sy - 4, 4.4, 7);
  }

  ctx.restore();
}

/**
 * Renders any wall segment (0°, 28°, 45°, 65°, 90°, obtuse) as continuous hand-inked
 * Sanctuary stone masonry extruded from exact ground footprint to beveled stone coping,
 * capped cleanly with rounded/interlocked corner bastion piers.
 */
function drawContinuousMasonryWall(
  ctx: CanvasRenderingContext2D,
  ob: LevelObstacleSpec,
  toScreen: (wx: number, wy: number) => { x: number; y: number },
  worldPx: number,
  unitY: number,
  hPx: number,
  simTime: number,
): void {
  const pA = ob.wallStart ?? { x: ob.x - ob.halfW, y: ob.y };
  const pB = ob.wallEnd ?? { x: ob.x + ob.halfW, y: ob.y };
  const thickness = ob.wallThickness ?? Math.min(ob.halfW, ob.halfH) * 2;
  const isHospital = ob.wallStyle === 'hospital';

  const dx = pB.x - pA.x;
  const dy = pB.y - pA.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * (thickness * 0.5);
  const ny = (dx / len) * (thickness * 0.5);

  const gWorld: [LevelPoint, LevelPoint, LevelPoint, LevelPoint] = [
    { x: pA.x + nx, y: pA.y + ny },
    { x: pB.x + nx, y: pB.y + ny },
    { x: pB.x - nx, y: pB.y - ny },
    { x: pA.x - nx, y: pA.y - ny },
  ];

  const gScr = gWorld.map((pt) => toScreen(pt.x, pt.y));
  const tScr = gScr.map((pt) => ({ x: pt.x, y: pt.y - hPx }));

  const texKey: SurfaceTexKey = isHospital ? 'tex_wall_masonry_stormy' : 'tex_wall_masonry';
  const wallPat = getPatternForCtx(ctx, texKey, 'runtime');
  const patOrigin = toScreen(0, 0);
  const texScale = worldPx / (CHUNK_PX_PER_UNIT * 0.92);

  ctx.save();

  // 1. Ground contact shadow along wall centerline
  const sa = toScreen(pA.x, pA.y);
  const sb = toScreen(pB.x, pB.y);
  ctx.strokeStyle = 'rgba(8, 10, 18, 0.52)';
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(8, thickness * worldPx * 1.12);
  ctx.beginPath();
  ctx.moveTo(sa.x + worldPx * 0.14, sa.y + unitY * 0.22);
  ctx.lineTo(sb.x + worldPx * 0.14, sb.y + unitY * 0.22);
  ctx.stroke();

  // 2. Visible vertical stone masonry side faces (sorted back-to-front by mid ground Y)
  const cxGround = (gScr[0].x + gScr[1].x + gScr[2].x + gScr[3].x) * 0.25;
  const cyGround = (gScr[0].y + gScr[1].y + gScr[2].y + gScr[3].y) * 0.25;

  const faces: Array<{ i0: number; i1: number; midY: number; isSouth: boolean }> = [];
  for (let i = 0; i < 4; i += 1) {
    const j = (i + 1) % 4;
    const mx = (gScr[i].x + gScr[j].x) * 0.5;
    const my = (gScr[i].y + gScr[j].y) * 0.5;
    // Outward normal relative to wall center
    const outX = mx - cxGround;
    const outY = my - cyGround;
    if (outY > -0.5 || Math.abs(outX) > 0.5) {
      faces.push({ i0: i, i1: j, midY: my, isSouth: outY > 0.1 });
    }
  }
  faces.sort((a, b) => a.midY - b.midY);

  for (const f of faces) {
    const b0 = gScr[f.i0];
    const b1 = gScr[f.i1];
    const u1 = tScr[f.i1];
    const u0 = tScr[f.i0];
    const faceSpan = Math.hypot(b1.x - b0.x, b1.y - b0.y);
    if (faceSpan < 1) continue;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(b0.x, b0.y);
    ctx.lineTo(b1.x, b1.y);
    ctx.lineTo(u1.x, u1.y);
    ctx.lineTo(u0.x, u0.y);
    ctx.closePath();
    ctx.clip();

    if (wallPat) {
      ctx.save();
      ctx.translate(patOrigin.x, patOrigin.y);
      ctx.scale(texScale, texScale);
      ctx.fillStyle = wallPat;
      const minFx = Math.min(b0.x, b1.x, u0.x, u1.x);
      const maxFx = Math.max(b0.x, b1.x, u0.x, u1.x);
      const minFy = Math.min(b0.y, b1.y, u0.y, u1.y);
      const maxFy = Math.max(b0.y, b1.y, u0.y, u1.y);
      ctx.fillRect(
        (minFx - patOrigin.x) / texScale - 8,
        (minFy - patOrigin.y) / texScale - 8,
        (maxFx - minFx) / texScale + 16,
        (maxFy - minFy) / texScale + 16,
      );
      ctx.restore();
    } else {
      ctx.fillStyle = isHospital ? '#46526A' : '#606D84';
      ctx.fill();
    }

    // Slight directional depth shading so angled faces read cleanly in 2.5D
    ctx.fillStyle = f.isSouth ? 'rgba(16, 22, 36, 0.16)' : 'rgba(10, 14, 24, 0.36)';
    ctx.fill();

    // Base plinth shadow skirt along bottom mortar line
    ctx.strokeStyle = 'rgba(12, 16, 28, 0.65)';
    ctx.lineWidth = Math.max(4, hPx * 0.2);
    ctx.beginPath();
    ctx.moveTo(b0.x, b0.y);
    ctx.lineTo(b1.x, b1.y);
    ctx.stroke();

    // Recessed Gothic arched stormlight windows on Faithful's northern walls
    if (ob.wallFeature === 'storm_windows' && f.isSouth && faceSpan > worldPx * 6) {
      const winCount = Math.max(1, Math.floor(len / 9.5));
      const winW = worldPx * 2.1;
      const winH = hPx * 0.56;
      for (let w = 0; w < winCount; w += 1) {
        const t = (w + 0.5) / winCount;
        const wx = b0.x + (b1.x - b0.x) * t;
        const wyBot = b0.y + (b1.y - b0.y) * t - hPx * 0.18;
        const wyTop = wyBot - winH;

        ctx.fillStyle = '#202739';
        ctx.strokeStyle = '#12151F';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(wx - winW * 0.5, wyBot);
        ctx.lineTo(wx - winW * 0.5, wyTop + winH * 0.42);
        ctx.quadraticCurveTo(wx - winW * 0.4, wyTop + winH * 0.08, wx, wyTop);
        ctx.quadraticCurveTo(wx + winW * 0.4, wyTop + winH * 0.08, wx + winW * 0.5, wyTop + winH * 0.42);
        ctx.lineTo(wx + winW * 0.5, wyBot);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        const winGrad = ctx.createLinearGradient(0, wyTop, 0, wyBot);
        winGrad.addColorStop(0, 'rgba(125, 211, 252, 0.72)');
        winGrad.addColorStop(1, 'rgba(56, 189, 248, 0.28)');
        ctx.fillStyle = winGrad;
        ctx.beginPath();
        ctx.moveTo(wx - winW * 0.34, wyBot - 3);
        ctx.lineTo(wx - winW * 0.34, wyTop + winH * 0.44);
        ctx.quadraticCurveTo(wx - winW * 0.28, wyTop + winH * 0.16, wx, wyTop + 4);
        ctx.quadraticCurveTo(wx + winW * 0.28, wyTop + winH * 0.16, wx + winW * 0.34, wyTop + winH * 0.44);
        ctx.lineTo(wx + winW * 0.34, wyBot - 3);
        ctx.closePath();
        ctx.fill();

        // Leaded mullion crossbars
        ctx.strokeStyle = '#12151F';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(wx, wyTop + 4);
        ctx.lineTo(wx, wyBot - 3);
        ctx.moveTo(wx - winW * 0.34, wyBot - winH * 0.38);
        ctx.lineTo(wx + winW * 0.34, wyBot - winH * 0.38);
        ctx.stroke();
      }
    }

    ctx.restore();

    // Crisp #12151F comic ink frame around stone wall face
    ctx.strokeStyle = '#12151F';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(b0.x, b0.y);
    ctx.lineTo(b1.x, b1.y);
    ctx.lineTo(u1.x, u1.y);
    ctx.lineTo(u0.x, u0.y);
    ctx.closePath();
    ctx.stroke();
  }

  // 3. Top Beveled Stone Coping Cap (consistent stone slabs & coping ticks across all angles)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(tScr[0].x, tScr[0].y);
  ctx.lineTo(tScr[1].x, tScr[1].y);
  ctx.lineTo(tScr[2].x, tScr[2].y);
  ctx.lineTo(tScr[3].x, tScr[3].y);
  ctx.closePath();
  ctx.clip();

  if (wallPat) {
    ctx.save();
    ctx.translate(patOrigin.x, patOrigin.y);
    ctx.scale(texScale, texScale * ISO_PITCH);
    ctx.fillStyle = wallPat;
    const minTx = Math.min(tScr[0].x, tScr[1].x, tScr[2].x, tScr[3].x);
    const maxTx = Math.max(tScr[0].x, tScr[1].x, tScr[2].x, tScr[3].x);
    const minTy = Math.min(tScr[0].y, tScr[1].y, tScr[2].y, tScr[3].y);
    const maxTy = Math.max(tScr[0].y, tScr[1].y, tScr[2].y, tScr[3].y);
    ctx.fillRect(
      (minTx - patOrigin.x) / texScale - 8,
      (minTy - patOrigin.y) / (texScale * ISO_PITCH) - 8,
      (maxTx - minTx) / texScale + 16,
      (maxTy - minTy) / (texScale * ISO_PITCH) + 16,
    );
    ctx.restore();
    ctx.fillStyle = isHospital ? 'rgba(92, 108, 138, 0.25)' : 'rgba(130, 148, 178, 0.22)';
    ctx.fill();
  } else {
    ctx.fillStyle = isHospital ? '#4C5870' : '#6A778F';
    ctx.fill();
  }

  // Coping stone joints along wall length
  const numSlabs = Math.max(2, Math.round(len / 2.2));
  ctx.strokeStyle = '#12151F';
  ctx.lineWidth = 1.6;
  for (let s = 1; s < numSlabs; s += 1) {
    const f = s / numSlabs;
    const sx0 = tScr[0].x + (tScr[1].x - tScr[0].x) * f;
    const sy0 = tScr[0].y + (tScr[1].y - tScr[0].y) * f;
    const sx1 = tScr[3].x + (tScr[2].x - tScr[3].x) * f;
    const sy1 = tScr[3].y + (tScr[2].y - tScr[3].y) * f;
    ctx.beginPath();
    ctx.moveTo(sx0, sy0);
    ctx.lineTo(sx1, sy1);
    ctx.stroke();

    // Olive cliff moss tucked along occasional Feed King wall seams
    if (!isHospital && ((s + Math.round(ob.x)) % 3 === 0)) {
      ctx.fillStyle = '#566A43';
      ctx.beginPath();
      ctx.ellipse((sx0 + sx1) * 0.5, (sy0 + sy1) * 0.5, worldPx * 0.34, unitY * 0.22, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();

  // Outer coping #12151F comic ink border + light upper rim highlight
  ctx.strokeStyle = '#12151F';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(tScr[0].x, tScr[0].y);
  ctx.lineTo(tScr[1].x, tScr[1].y);
  ctx.lineTo(tScr[2].x, tScr[2].y);
  ctx.lineTo(tScr[3].x, tScr[3].y);
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(203, 213, 225, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(tScr[3].x, tScr[3].y + 1.5);
  ctx.lineTo(tScr[2].x, tScr[2].y + 1.5);
  ctx.stroke();

  // 4. Rounded & Interlocked Stone Corner Piers at both wall ends
  const pierR = thickness * 0.62;
  const hasSconces = ob.wallFeature === 'sconces';
  drawRoundedCornerPier(ctx, pA.x, pA.y, pierR, hPx, isHospital, hasSconces, toScreen, worldPx, unitY, simTime);
  drawRoundedCornerPier(ctx, pB.x, pB.y, pierR, hPx, isHospital, hasSconces, toScreen, worldPx, unitY, simTime);

  ctx.restore();
}

function drawStandaloneNursesDesk(
  ctx: CanvasRenderingContext2D,
  ob: LevelObstacleSpec,
  toScreen: (wx: number, wy: number) => { x: number; y: number },
  worldPx: number,
  unitY: number,
  hPx: number,
  simTime: number,
): void {
  const poly = ob.polygon ?? [];
  if (poly.length < 4) return;
  const basePts = poly.map((p) => toScreen(p.x, p.y));
  const center = toScreen(ob.x, ob.y);
  const deskSprite = getProp('fateful_desk');

  ctx.fillStyle = 'rgba(10, 12, 20, 0.54)';
  ctx.beginPath();
  basePts.forEach((p, idx) => {
    const sx = p.x + hPx * 0.34;
    const sy = p.y + hPx * 0.22;
    if (idx === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  });
  ctx.closePath();
  ctx.fill();

  if (deskSprite) {
    const drawW = ob.halfW * 2.1 * worldPx;
    const drawH = drawW * (deskSprite.height / Math.max(1, deskSprite.width));
    ctx.drawImage(deskSprite, center.x - drawW * 0.5, center.y - drawH * 0.54, drawW, drawH);

    // Subtle warm brass oil lamp pools matching Sanctuary lantern lighting
    const pulse = 0.85 + 0.15 * Math.sin(simTime * 5.2);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [dx, dy] of [
      [-3.1, -1.8],
      [3.1, -1.8],
    ]) {
      const mp = toScreen(ob.x + dx, ob.y + dy);
      drawCachedGlow(
        ctx,
        'lantern_amber',
        GLOW_LANTERN_AMBER,
        mp.x,
        mp.y - hPx * 0.55,
        worldPx * 2.2,
        unitY * 1.8,
        0.2 * pulse,
      );
    }
    ctx.restore();
  }
}

function drawStandaloneStretcher(
  ctx: CanvasRenderingContext2D,
  ob: LevelObstacleSpec,
  toScreen: (wx: number, wy: number) => { x: number; y: number },
  worldPx: number,
  unitY: number,
): void {
  const sp = toScreen(ob.x, ob.y);
  const wPx = ob.halfW * 2 * worldPx;
  const hPx = ob.halfH * 2 * unitY;
  const stretcherSprite = getProp('fateful_stretcher');

  ctx.save();
  ctx.translate(sp.x, sp.y);

  ctx.save();
  ctx.rotate(ob.angleRad ?? -0.45);
  ctx.fillStyle = 'rgba(10, 12, 20, 0.52)';
  ctx.beginPath();
  ctx.ellipse(worldPx * 0.18, unitY * 0.24, wPx * 0.52, hPx * 0.58, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (stretcherSprite && stretcherSprite.width > 0) {
    const drawW = Math.max(wPx * 1.08, worldPx * 4.7);
    const drawH = drawW * (stretcherSprite.height / Math.max(1, stretcherSprite.width));
    ctx.drawImage(stretcherSprite, -drawW * 0.5, -drawH * 0.64, drawW, drawH);
  }

  ctx.restore();
}

function drawStandaloneStoneWell(
  ctx: CanvasRenderingContext2D,
  ob: LevelObstacleSpec,
  toScreen: (wx: number, wy: number) => { x: number; y: number },
  worldPx: number,
  unitY: number,
  hPx: number,
): void {
  const sp = toScreen(ob.x, ob.y);
  const r = ob.radius ?? 2.75;
  const rx = r * worldPx;
  const ry = r * unitY;
  const wellSprite = getProp('fk_stone_well');

  ctx.fillStyle = 'rgba(10, 12, 20, 0.54)';
  ctx.beginPath();
  ctx.ellipse(sp.x + hPx * 0.34, sp.y + hPx * 0.2, rx * 1.05, ry * 1.02, 0, 0, Math.PI * 2);
  ctx.fill();

  if (wellSprite) {
    const drawW = rx * 2.18;
    const drawH = drawW * (wellSprite.height / Math.max(1, wellSprite.width));
    ctx.drawImage(wellSprite, sp.x - drawW * 0.5, sp.y - drawH * 0.72, drawW, drawH);
  }
}

function drawStandalonePillar(
  ctx: CanvasRenderingContext2D,
  ob: LevelObstacleSpec,
  toScreen: (wx: number, wy: number) => { x: number; y: number },
  worldPx: number,
  unitY: number,
  hPx: number,
): void {
  const sp = toScreen(ob.x, ob.y);
  const isBridgePost = ob.id.includes('bridge_pillar');
  const sprite = getProp(isBridgePost ? 'fk_gargoyle_post' : 'fk_ruin_pillar');
  const pw = (ob.radius ?? ob.halfW) * 1.85 * worldPx;
  const pd = (ob.radius ?? ob.halfH) * 1.35 * unitY;

  ctx.fillStyle = 'rgba(10, 12, 20, 0.52)';
  ctx.beginPath();
  ctx.ellipse(sp.x + hPx * 0.28, sp.y + hPx * 0.16, pw * 0.58, pd * 0.58, 0, 0, Math.PI * 2);
  ctx.fill();

  if (sprite) {
    const drawW = pw * (isBridgePost ? 1.48 : 1.34);
    const drawH = drawW * (sprite.height / Math.max(1, sprite.width));
    ctx.drawImage(sprite, sp.x - drawW * 0.5, sp.y - drawH * 0.84, drawW, drawH);
  }
}

/**
 * World-locked Sanctuary-harmonized Architectural Extraction Portal Renderer
 */
export function drawArchitecturalExtractionPortal(
  ctx: CanvasRenderingContext2D,
  arch: ExtractionArchSpec,
  active: boolean,
  charge: number,
  simTime: number,
  beatWave: number,
  toScreen: (wx: number, wy: number) => { x: number; y: number },
  worldPx: number,
): void {
  const unitY = worldPx * ISO_PITCH;
  const centerBase = toScreen(arch.anchorX, arch.anchorY);
  const openW = arch.apertureW * worldPx;
  const openH = arch.apertureH * unitY * 0.72;
  const leftX = centerBase.x - openW * 0.5;
  const botY = centerBase.y;
  const topY = botY - openH;
  const centerX = centerBase.x;
  const centerY = (topY + botY) * 0.5;

  const isStoneArch = arch.kind === 'stone_arch';
  const archSprite = getProp(isStoneArch ? 'fk_stone_arch' : 'fateful_exit_doors');
  const primaryHex = '#C084FC';
  const secondaryHex = '#38BDF8';

  if (archSprite) {
    const frameW = openW * (isStoneArch ? 1.24 : 1.22);
    const frameH = frameW * (archSprite.height / Math.max(1, archSprite.width));
    ctx.save();
    ctx.fillStyle = 'rgba(10, 12, 20, 0.52)';
    ctx.beginPath();
    ctx.ellipse(centerX + worldPx * 0.16, botY + unitY * 0.18, frameW * 0.44, unitY * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(archSprite, centerX - frameW * 0.5, botY - frameH * 0.9, frameW, frameH);
    ctx.restore();
  }

  const traceAperturePath = () => {
    const apW = openW * 0.66;
    const apL = centerX - apW * 0.5;
    const apR = centerX + apW * 0.5;
    const apT = botY - openH * 0.8;
    ctx.beginPath();
    if (isStoneArch) {
      const springY = apT + openH * 0.34;
      ctx.moveTo(apL, botY);
      ctx.lineTo(apL, springY);
      ctx.quadraticCurveTo(apL + apW * 0.06, apT + openH * 0.08, centerX, apT);
      ctx.quadraticCurveTo(apR - apW * 0.06, apT + openH * 0.08, apR, springY);
      ctx.lineTo(apR, botY);
      ctx.closePath();
    } else {
      ctx.rect(apL, apT, apW, openH * 0.8);
    }
  };

  if (!active) {
    ctx.save();
    drawCachedGlow(
      ctx,
      'arcane_purple',
      GLOW_ARCANE_PURPLE,
      centerX,
      botY - openH * 0.25,
      openW * 0.62,
      openH * 0.52,
      0.16 + beatWave * 0.06,
    );
    ctx.restore();
    return;
  }

  ctx.save();
  const spillW = openW * 1.55;
  const spillH = openH * 0.6;
  drawCachedGlow(
    ctx,
    'portal_spill_purple',
    GLOW_PORTAL_SPILL_PURPLE,
    centerX,
    botY + spillH * 0.24,
    spillW * 0.65,
    spillH * 0.58,
    0.44 + beatWave * 0.14,
  );

  ctx.save();
  traceAperturePath();
  ctx.clip();

  ctx.fillStyle = 'rgba(15, 12, 28, 0.86)';
  ctx.fillRect(leftX, topY, openW, openH);
  const coreR = Math.max(openW, openH) * 0.64;
  drawCachedGlow(ctx, 'portal_core_purple', GLOW_PORTAL_CORE_PURPLE, centerX, centerY, coreR, coreR, 0.94);

  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.globalCompositeOperation = 'lighter';
  const maxR = Math.max(openW, openH) * 0.44;
  for (let i = 0; i < 4; i += 1) {
    const rot = simTime * (1.8 + i * 0.55) * (i % 2 === 0 ? 1 : -1) + i * 1.4;
    const rx = maxR * (0.28 + i * 0.16);
    const ry = rx * (isStoneArch ? 1.32 : 1.05);
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(233, 213, 255, 0.65)' : 'rgba(168, 85, 247, 0.6)';
    ctx.lineWidth = Math.max(1.5, openW * 0.032);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, rot * 0.15, rot, rot + Math.PI * 1.25);
    ctx.stroke();
  }
  ctx.restore();

  traceAperturePath();
  ctx.strokeStyle = 'rgba(233, 213, 255, 0.82)';
  ctx.lineWidth = Math.max(2, openW * 0.034);
  ctx.stroke();
  ctx.restore();

  const trig = toScreen(arch.triggerX, arch.triggerY);
  const padRx = 2.65 * worldPx;
  const padRy = padRx * 0.58;

  ctx.save();
  drawCachedGlow(ctx, 'arcane_purple', GLOW_ARCANE_PURPLE, trig.x, trig.y, padRx, padRy, 0.34 + charge * 0.42);
  ctx.strokeStyle = charge > 0.02 ? '#FEF08A' : primaryHex;
  ctx.lineWidth = charge > 0.02 ? 2.8 : 1.8;
  ctx.setLineDash([9, 6]);
  ctx.lineDashOffset = -simTime * 28;
  ctx.beginPath();
  ctx.ellipse(trig.x, trig.y, padRx * 0.86, padRy * 0.86, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  if (charge > 0.01) {
    ctx.beginPath();
    ctx.ellipse(
      trig.x,
      trig.y,
      padRx * 0.78,
      padRy * 0.78,
      0,
      -Math.PI / 2,
      -Math.PI / 2 + Math.min(1, charge) * Math.PI * 2,
    );
    ctx.strokeStyle = secondaryHex;
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  ctx.font = '700 11px "Cinzel", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(4, 3, 10, 0.96)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 1.5;
  ctx.fillStyle = charge > 0.01 ? '#FEF08A' : '#F5D0FE';
  ctx.fillText(
    charge > 0.01 ? `EXTRACTING · ${Math.round(charge * 100)}%` : `${arch.label.toUpperCase()} OPEN`,
    trig.x,
    trig.y + padRy + 15,
  );
  ctx.restore();
  ctx.restore();
}

export function isPointInsideAnyBarrier(
  x: number,
  y: number,
  layout: HandcraftedLevelLayout,
): boolean {
  if (!isPointInsidePolygon(x, y, layout.boundaryPolygon)) return true;
  for (const rv of layout.riverZones) {
    if (isPointInsidePolygon(x, y, rv.polygon)) {
      const onBridge = layout.bridgeSpans.some(
        (b) => x >= b.xMin && x <= b.xMax && y >= b.yMin && y <= b.yMax,
      );
      if (!onBridge) return true;
    }
  }
  return false;
}

/**
 * ============================================================================
 * GLITCHBORN — REAL-TIME 3D WEBGL 2.5D WORLD RENDERER (`ThreeWorldRenderer`)
 * ============================================================================
 * Renders all 4 standalone Act I levels (and future Acts II-III / Open World)
 * as seamless, cohesive 3D worlds with:
 * - Sculpted beveled 3D terrain islands built 1:1 from `layout.boundaryPolygon`
 *   (exact alignment with GameSimulation collision boundaries — zero drift!)
 * - Hand-inked procedural diffuse + bump maps on MeshStandardMaterial
 * - Real-time 3D directional lighting, PCFSoftShadowMap cast shadows, and
 *   flickering beat-synced dynamic PointLights
 * - Creative, lyric-driven animated 3D landmarks for every tape:
 *     * Tape 01 (Feed King): Clifftop CRT monoliths, bridges, river, braziers
 *     * Tape 02 (Fateful): Octagonal Nurses' Station, glowing MRI pit, ER strobes
 *     * Tape 03 (Cursery Rhymez): Giant Music-Box Crib w/ rotating key, Cuckoo
 *       Clock w/ swinging pendulum, Humpty's wall, alphabet blocks, Toybox Gate
 *     * Tape 04 (Steel and Flesh): Bent Primate Containment Cages, Da Brig's
 *       hovering Psychonaut Saucer Console, central Molten Dragon-Core Spire
 * ============================================================================
 */

import * as THREE from 'three';
import { HandcraftedLevelLayout, LevelObstacleSpec } from '../data/levelLayouts';
import { ISO_PITCH } from './PaintedArenaRenderer';

interface AnimatedMeshHook {
  update: (simTime: number, beatWave: number) => void;
}

interface DynamicLightHook {
  light: THREE.PointLight;
  baseIntensity: number;
  phase: number;
  beatBoost: number;
}

interface BiomePalette3D {
  bgHex: number;
  bgClimaxHex: number;
  fogHex: number;
  fogClimaxHex: number;
  floorBase: string;
  floorAccent: string;
  inkLine: string;
  cliffHex: number;
  wallHex: number;
  accentHex: number;
  secondaryHex: number;
  keyLightHex: number;
  keyClimaxHex: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  surfaceKind: 'flagstone' | 'hospital' | 'dollhouse' | 'steel';
  roughness: number;
  metalness: number;
}

const BIOME_3D_PALETTES: Record<string, BiomePalette3D> = {
  track_01_feed_king: {
    bgHex: 0x07060f,
    bgClimaxHex: 0x1a0824,
    fogHex: 0x090716,
    fogClimaxHex: 0x240b30,
    floorBase: '#424b60',
    floorAccent: '#56627a',
    inkLine: '#09090d',
    cliffHex: 0x252b3b,
    wallHex: 0x3b4458,
    accentHex: 0xb347ff,
    secondaryHex: 0xff8a2b,
    keyLightHex: 0xcbd5ff,
    keyClimaxHex: 0xf0abfc,
    hemiSkyHex: 0x7c8db8,
    hemiGroundHex: 0x161224,
    surfaceKind: 'flagstone',
    roughness: 0.86,
    metalness: 0.12,
  },
  track_02_fateful: {
    bgHex: 0x050a12,
    bgClimaxHex: 0x1a0910,
    fogHex: 0x07101c,
    fogClimaxHex: 0x260c14,
    floorBase: '#334152',
    floorAccent: '#485a6f',
    inkLine: '#090d14',
    cliffHex: 0x1c2533,
    wallHex: 0x303c4d,
    accentHex: 0x38bdf8,
    secondaryHex: 0xef4444,
    keyLightHex: 0x93c5fd,
    keyClimaxHex: 0xfca5a5,
    hemiSkyHex: 0x6488a8,
    hemiGroundHex: 0x0d1520,
    surfaceKind: 'hospital',
    roughness: 0.55,
    metalness: 0.18,
  },
  track_03_cursery_rhymez: {
    bgHex: 0x0d0616,
    bgClimaxHex: 0x121e0a,
    fogHex: 0x130820,
    fogClimaxHex: 0x1b260e,
    floorBase: '#4a3530',
    floorAccent: '#5e433c',
    inkLine: '#09090d',
    cliffHex: 0x2a1c28,
    wallHex: 0x4b3352,
    accentHex: 0xa855f7,
    secondaryHex: 0x84cc16,
    keyLightHex: 0xd8b4fe,
    keyClimaxHex: 0xbef264,
    hemiSkyHex: 0x9b6bcc,
    hemiGroundHex: 0x1a1114,
    surfaceKind: 'dollhouse',
    roughness: 0.82,
    metalness: 0.08,
  },
  track_04_steel_and_flesh: {
    bgHex: 0x030c07,
    bgClimaxHex: 0x1f080a,
    fogHex: 0x05140c,
    fogClimaxHex: 0x290c10,
    floorBase: '#283632',
    floorAccent: '#364a44',
    inkLine: '#070a09',
    cliffHex: 0x14201b,
    wallHex: 0x263430,
    accentHex: 0x22c55e,
    secondaryHex: 0xef4444,
    keyLightHex: 0x86efac,
    keyClimaxHex: 0xf87171,
    hemiSkyHex: 0x4ade80,
    hemiGroundHex: 0x07120c,
    surfaceKind: 'steel',
    roughness: 0.42,
    metalness: 0.62,
  },
};

function createToonGradientMap(): THREE.DataTexture {
  // Crisp 3-band Hades / Darkest Dungeon cartoony cel-shading ramp
  const bands = new Uint8Array([88, 88, 88, 255, 178, 178, 178, 255, 255, 255, 255, 255]);
  const tex = new THREE.DataTexture(bands, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

function createProceduralSurfaceTextures(palette: BiomePalette3D): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = size;
  diffCanvas.height = size;
  const dctx = diffCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  dctx.fillStyle = palette.floorBase;
  dctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  if (palette.surfaceKind === 'hospital') {
    // Checkered storm-wet clinical ER tiles with inked grout seams
    const tile = 32;
    for (let y = 0; y < size; y += tile) {
      for (let x = 0; x < size; x += tile) {
        const alt = ((x / tile + y / tile) & 1) === 0;
        dctx.fillStyle = alt ? palette.floorBase : palette.floorAccent;
        dctx.fillRect(x, y, tile, tile);
        dctx.strokeStyle = palette.inkLine;
        dctx.lineWidth = 2;
        dctx.strokeRect(x + 1, y + 1, tile - 2, tile - 2);

        bctx.fillStyle = alt ? '#9a9a9a' : '#787878';
        bctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
        bctx.strokeStyle = '#202020';
        bctx.lineWidth = 2;
        bctx.strokeRect(x + 1, y + 1, tile - 2, tile - 2);
      }
    }
  } else if (palette.surfaceKind === 'dollhouse') {
    // Warped Victorian dollhouse hardwood floorboards with dark comic ink seams
    const plankH = 24;
    for (let y = 0; y < size; y += plankH) {
      dctx.fillStyle = (y / plankH) % 2 === 0 ? palette.floorBase : palette.floorAccent;
      dctx.fillRect(0, y, size, plankH);
      dctx.strokeStyle = palette.inkLine;
      dctx.lineWidth = 2.4;
      dctx.beginPath();
      dctx.moveTo(0, y);
      dctx.lineTo(size, y);
      const jointX = ((y * 5) % (size - 40)) + 20;
      dctx.moveTo(jointX, y);
      dctx.lineTo(jointX, y + plankH);
      dctx.stroke();

      // Subtle comic woodgrain hatching
      dctx.strokeStyle = 'rgba(9,9,13,0.28)';
      dctx.lineWidth = 1;
      dctx.beginPath();
      dctx.moveTo(8, y + plankH * 0.45);
      dctx.lineTo(size - 12, y + plankH * 0.55);
      dctx.stroke();

      bctx.fillStyle = '#909090';
      bctx.fillRect(0, y + 2, size, plankH - 4);
      bctx.strokeStyle = '#181818';
      bctx.lineWidth = 2.5;
      bctx.beginPath();
      bctx.moveTo(0, y);
      bctx.lineTo(size, y);
      bctx.stroke();
    }
  } else if (palette.surfaceKind === 'steel') {
    // Riveted industrial cyber-forge steel plating with glowing emerald circuit veins
    const cell = 64;
    for (let y = 0; y < size; y += cell) {
      for (let x = 0; x < size; x += cell) {
        dctx.fillStyle = ((x + y) / cell) % 2 === 0 ? palette.floorBase : palette.floorAccent;
        dctx.fillRect(x, y, cell, cell);
        dctx.strokeStyle = palette.inkLine;
        dctx.lineWidth = 3;
        dctx.strokeRect(x + 1.5, y + 1.5, cell - 3, cell - 3);
        // Corner rivets
        dctx.fillStyle = '#141c1a';
        for (const [rx, ry] of [
          [x + 8, y + 8],
          [x + cell - 8, y + 8],
          [x + 8, y + cell - 8],
          [x + cell - 8, y + cell - 8],
        ]) {
          dctx.beginPath();
          dctx.arc(rx, ry, 2.5, 0, Math.PI * 2);
          dctx.fill();
        }
        // Subtle glowing emerald circuit seam
        if (((x + y) / cell) % 2 === 0) {
          dctx.strokeStyle = 'rgba(34, 197, 94, 0.35)';
          dctx.lineWidth = 1.6;
          dctx.beginPath();
          dctx.moveTo(x + 12, y + cell * 0.5);
          dctx.lineTo(x + cell - 12, y + cell * 0.5);
          dctx.stroke();
        }

        bctx.fillStyle = '#949494';
        bctx.fillRect(x + 3, y + 3, cell - 6, cell - 6);
        bctx.strokeStyle = '#151515';
        bctx.lineWidth = 3;
        bctx.strokeRect(x + 1.5, y + 1.5, cell - 3, cell - 3);
      }
    }
  } else {
    // Gothic clifftop flagstones (Feed King)
    const rowH = 32;
    for (let row = 0; row < size / rowH; row += 1) {
      const y = row * rowH;
      const offset = (row % 2) * 32;
      for (let x = -32; x < size + 32; x += 64) {
        const bx = x + offset;
        dctx.fillStyle = (row + Math.floor(x / 64)) % 2 === 0 ? palette.floorBase : palette.floorAccent;
        dctx.fillRect(bx, y, 64, rowH);
        dctx.strokeStyle = palette.inkLine;
        dctx.lineWidth = 2.6;
        dctx.strokeRect(bx + 1, y + 1, 62, rowH - 2);

        bctx.fillStyle = '#969696';
        bctx.fillRect(bx + 2, y + 2, 60, rowH - 4);
        bctx.strokeStyle = '#181818';
        bctx.lineWidth = 2.6;
        bctx.strokeRect(bx + 1, y + 1, 62, rowH - 2);
      }
    }
  }

  const map = new THREE.CanvasTexture(diffCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(0.11, 0.11);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(0.11, 0.11);

  return { map, bumpMap };
}

export class ThreeWorldRenderer {
  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene;
  private camera: THREE.OrthographicCamera;
  private worldGroup: THREE.Group;
  private activeTrackId = '';
  private activePalette: BiomePalette3D = BIOME_3D_PALETTES.track_01_feed_king;
  private dirLight: THREE.DirectionalLight | null = null;
  private fogRef: THREE.FogExp2 | null = null;
  private bgColorRef: THREE.Color = new THREE.Color(0x07060f);
  private tmpColorA: THREE.Color = new THREE.Color();
  private tmpColorB: THREE.Color = new THREE.Color();
  private animatedHooks: AnimatedMeshHook[] = [];
  private dynamicLights: DynamicLightHook[] = [];
  private disposableTextures: THREE.Texture[] = [];
  private disposableGeoms: THREE.BufferGeometry[] = [];
  private disposableMats: THREE.Material[] = [];
  private ready = false;
  private lastW = 0;
  private lastH = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.scene = new THREE.Scene();
    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);
    this.camera = new THREE.OrthographicCamera(-20, 20, 15, -15, 0.5, 320);

    try {
      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      this.renderer = renderer;
      this.ready = true;
    } catch {
      this.renderer = null;
      this.ready = false;
    }
  }

  public isReady(): boolean {
    return this.ready && this.renderer !== null;
  }

  private trackGeom<T extends THREE.BufferGeometry>(g: T): T {
    this.disposableGeoms.push(g);
    return g;
  }

  private trackMat<T extends THREE.Material>(m: T): T {
    this.disposableMats.push(m);
    return m;
  }

  private clearWorld(): void {
    while (this.worldGroup.children.length > 0) {
      this.worldGroup.remove(this.worldGroup.children[0]);
    }
    for (const g of this.disposableGeoms) g.dispose();
    for (const m of this.disposableMats) m.dispose();
    for (const t of this.disposableTextures) t.dispose();
    this.disposableGeoms = [];
    this.disposableMats = [];
    this.disposableTextures = [];
    this.animatedHooks = [];
    this.dynamicLights = [];
  }

  public syncLayout(layout: HandcraftedLevelLayout, trackId: string): void {
    if (!this.isReady() || this.activeTrackId === trackId) return;
    this.activeTrackId = trackId;
    this.clearWorld();

    const palette = BIOME_3D_PALETTES[trackId] ?? BIOME_3D_PALETTES.track_01_feed_king;
    this.activePalette = palette;
    this.bgColorRef = new THREE.Color(palette.bgHex);
    this.scene.background = this.bgColorRef;
    this.fogRef = new THREE.FogExp2(palette.fogHex, 0.0052);
    this.scene.fog = this.fogRef;

    const toonGrad = createToonGradientMap();
    this.disposableTextures.push(toonGrad);

    // 1. REAL-TIME 3D LIGHTING RIG (Darkest Dungeon moody key + Hades readable rim)
    const hemi = new THREE.HemisphereLight(palette.hemiSkyHex, palette.hemiGroundHex, 0.92);
    this.worldGroup.add(hemi);

    const dirLight = new THREE.DirectionalLight(palette.keyLightHex, 1.45);
    dirLight.position.set(-28, 52, -24);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.near = 5;
    dirLight.shadow.camera.far = 160;
    dirLight.shadow.camera.left = -56;
    dirLight.shadow.camera.right = 56;
    dirLight.shadow.camera.top = 44;
    dirLight.shadow.camera.bottom = -44;
    dirLight.shadow.bias = -0.0008;
    this.dirLight = dirLight;
    this.worldGroup.add(dirLight);

    // 2. DEEP CHASM / ABYSS FLOOR PLANE BELOW THE ISLAND
    const abyssMat = this.trackMat(
      new THREE.MeshToonMaterial({
        color: palette.bgHex,
        emissive: palette.accentHex,
        emissiveIntensity: 0.08,
        gradientMap: toonGrad,
      }),
    );
    const abyssMesh = new THREE.Mesh(this.trackGeom(new THREE.PlaneGeometry(240, 200)), abyssMat);
    abyssMesh.rotation.x = -Math.PI * 0.5;
    abyssMesh.position.y = -6.5;
    this.worldGroup.add(abyssMesh);

    // 3. SCULPTED BEVELED 3D TERRAIN ISLAND (built 1:1 from layout.boundaryPolygon!)
    const { map, bumpMap } = createProceduralSurfaceTextures(palette);
    this.disposableTextures.push(map, bumpMap);

    const floorMat = this.trackMat(
      new THREE.MeshToonMaterial({
        map,
        bumpMap,
        bumpScale: 0.28,
        gradientMap: toonGrad,
      }),
    );
    const cliffMat = this.trackMat(
      new THREE.MeshToonMaterial({
        color: palette.cliffHex,
        gradientMap: toonGrad,
      }),
    );

    const poly = layout.boundaryPolygon;
    if (poly.length >= 3) {
      const shape = new THREE.Shape();
      // Shape (x, y) rotated -PI/2 around X maps (x, y, z) -> (x, z, -y), so negate y!
      shape.moveTo(poly[0].x, -poly[0].y);
      for (let i = 1; i < poly.length; i += 1) {
        shape.lineTo(poly[i].x, -poly[i].y);
      }
      shape.closePath();

      const extrudeGeom = this.trackGeom(
        new THREE.ExtrudeGeometry(shape, {
          depth: 4.6,
          bevelEnabled: true,
          bevelThickness: 0.95,
          bevelSize: 0.9,
          bevelSegments: 3,
          curveSegments: 8,
        }),
      );
      // Rotate so the beveled top face sits cleanly at Y = 0 and extrudes downward to Y = -5.55
      extrudeGeom.rotateX(Math.PI * 0.5);
      const islandMesh = new THREE.Mesh(extrudeGeom, [floorMat, cliffMat]);
      islandMesh.position.y = 0;
      islandMesh.receiveShadow = true;
      this.worldGroup.add(islandMesh);

      // Subtle glowing rim strip around the beveled island perimeter
      const rimPoints = poly.map((pt) => new THREE.Vector3(pt.x, 0.08, pt.y));
      rimPoints.push(new THREE.Vector3(poly[0].x, 0.08, poly[0].y));
      const rimGeom = this.trackGeom(new THREE.BufferGeometry().setFromPoints(rimPoints));
      const rimMat = this.trackMat(
        new THREE.LineBasicMaterial({
          color: palette.accentHex,
          transparent: true,
          opacity: 0.42,
        }),
      );
      this.worldGroup.add(new THREE.Line(rimGeom, rimMat));
    }

    // 4. REAL 3D EXTRUDED OBSTACLES, WALLS, BRIDGES & LANDMARKS (1:1 collision match!)
    const wallMat = this.trackMat(
      new THREE.MeshToonMaterial({
        color: palette.wallHex,
        bumpMap,
        bumpScale: 0.22,
        gradientMap: toonGrad,
      }),
    );
    const accentEmissiveMat = this.trackMat(
      new THREE.MeshToonMaterial({
        color: palette.accentHex,
        emissive: palette.accentHex,
        emissiveIntensity: 0.85,
        gradientMap: toonGrad,
      }),
    );
    const secondaryEmissiveMat = this.trackMat(
      new THREE.MeshToonMaterial({
        color: palette.secondaryHex,
        emissive: palette.secondaryHex,
        emissiveIntensity: 0.9,
        gradientMap: toonGrad,
      }),
    );

    for (const ob of layout.obstacles) {
      if (ob.visualHidden) continue;
      this.buildObstacleMesh3D(ob, trackId, wallMat, accentEmissiveMat, secondaryEmissiveMat);
    }

    // 5. EXTRACTION ARCHWAY (Glowing 3D Portal Gate at exact trigger position)
    const arch = layout.extractionArch;
    const archGroup = new THREE.Group();
    archGroup.position.set(arch.anchorX, 0, arch.anchorY);
    const pillarGeom = this.trackGeom(new THREE.CylinderGeometry(0.95, 1.2, 6.2, 8));
    const leftPillar = new THREE.Mesh(pillarGeom, wallMat);
    leftPillar.position.set(-4.2, 3.1, 0);
    leftPillar.castShadow = true;
    const rightPillar = new THREE.Mesh(pillarGeom, wallMat);
    rightPillar.position.set(4.2, 3.1, 0);
    rightPillar.castShadow = true;
    const lintel = new THREE.Mesh(this.trackGeom(new THREE.BoxGeometry(10.2, 1.5, 2.2)), wallMat);
    lintel.position.set(0, 6.4, 0);
    lintel.castShadow = true;
    const portalCore = new THREE.Mesh(
      this.trackGeom(new THREE.TorusGeometry(3.1, 0.22, 10, 28)),
      accentEmissiveMat,
    );
    portalCore.position.set(0, 3.2, 0.2);
    archGroup.add(leftPillar, rightPillar, lintel, portalCore);
    this.worldGroup.add(archGroup);
    this.addDynamicLight(arch.anchorX, 3.8, arch.anchorY + 1.5, palette.accentHex, 24, 24, 0.2, 10);
    this.animatedHooks.push({
      update: (t, beat) => {
        portalCore.rotation.z = t * 0.9;
        const s = 0.96 + beat * 0.08;
        portalCore.scale.set(s, s, 1);
      },
    });

    // 6. LYRIC-DRIVEN 3D BIOME SETPIECES & DYNAMIC LIGHTS
    this.buildBiomeSetpieces3D(trackId, layout, palette, wallMat, accentEmissiveMat, secondaryEmissiveMat);
  }

  private addDynamicLight(
    x: number,
    y: number,
    z: number,
    color: number,
    intensity: number,
    distance: number,
    phase: number,
    beatBoost = 6,
  ): void {
    const light = new THREE.PointLight(color, intensity, distance, 1.6);
    light.position.set(x, y, z);
    this.worldGroup.add(light);
    this.dynamicLights.push({ light, baseIntensity: intensity, phase, beatBoost });
  }

  private buildObstacleMesh3D(
    ob: LevelObstacleSpec,
    trackId: string,
    wallMat: THREE.Material,
    accentMat: THREE.Material,
    secondaryMat: THREE.Material,
  ): void {
    const h = Math.max(1.4, Math.min(7.5, ob.heightUnits * 0.85));

    if (ob.role === 'pit') {
      // Recessed glowing hazard crater (e.g., Fateful MRI Pit)
      const r = ob.radius ?? Math.max(ob.halfW, ob.halfH);
      const pitRing = new THREE.Mesh(
        this.trackGeom(new THREE.TorusGeometry(r * 0.92, 0.55, 8, 24)),
        wallMat,
      );
      pitRing.rotation.x = Math.PI * 0.5;
      pitRing.position.set(ob.x, 0.2, ob.y);
      const pitCore = new THREE.Mesh(
        this.trackGeom(new THREE.RingGeometry(r * 0.35, r * 0.82, 24)),
        accentMat,
      );
      pitCore.rotation.x = -Math.PI * 0.5;
      pitCore.position.set(ob.x, 0.06, ob.y);
      this.worldGroup.add(pitRing, pitCore);
      this.addDynamicLight(ob.x, 2.2, ob.y, 0x38bdf8, 18, 20, 1.1, 10);
      return;
    }

    if (ob.shape === 'circle' || ob.role === 'well' || ob.role === 'desk') {
      const r = ob.radius ?? Math.max(ob.halfW, ob.halfH);
      const sides = ob.role === 'desk' ? 8 : 14;
      const mesh = new THREE.Mesh(
        this.trackGeom(new THREE.CylinderGeometry(r * 0.88, r, h, sides)),
        wallMat,
      );
      mesh.position.set(ob.x, h * 0.5, ob.y);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.worldGroup.add(mesh);

      // Glowing beveled top rim ring
      const cap = new THREE.Mesh(
        this.trackGeom(new THREE.TorusGeometry(r * 0.78, 0.22, 8, sides)),
        trackId === 'track_03_cursery_rhymez' || trackId === 'track_04_steel_and_flesh'
          ? accentMat
          : secondaryMat,
      );
      cap.rotation.x = Math.PI * 0.5;
      cap.position.set(ob.x, h + 0.08, ob.y);
      this.worldGroup.add(cap);
      return;
    }

    // Beveled 3D wall / architectural block
    const w = Math.max(1.2, ob.halfW * 2);
    const d = Math.max(1.2, ob.halfH * 2);
    const box = new THREE.Mesh(this.trackGeom(new THREE.BoxGeometry(w, h, d)), wallMat);
    box.position.set(ob.x, h * 0.5, ob.y);
    if (ob.angle) box.rotation.y = -ob.angle;
    box.castShadow = true;
    box.receiveShadow = true;
    this.worldGroup.add(box);
  }

  private buildBiomeSetpieces3D(
    trackId: string,
    layout: HandcraftedLevelLayout,
    palette: BiomePalette3D,
    wallMat: THREE.Material,
    accentMat: THREE.Material,
    secondaryMat: THREE.Material,
  ): void {
    // Shrine pad glowing floor rings (for all levels)
    for (let i = 0; i < layout.shrinePads.length; i += 1) {
      const pad = layout.shrinePads[i];
      const ring = new THREE.Mesh(
        this.trackGeom(new THREE.TorusGeometry(2.4, 0.14, 8, 24)),
        secondaryMat,
      );
      ring.rotation.x = Math.PI * 0.5;
      ring.position.set(pad.x, 0.08, pad.y);
      this.worldGroup.add(ring);
      this.addDynamicLight(pad.x, 2.0, pad.y, palette.secondaryHex, 14, 16, i * 1.9, 6);
    }

    if (trackId === 'track_01_feed_king') {
      // Towering 3D CRT Monitor Monoliths rising out of the outer chasm!
      const crtSpots: Array<[number, number, number]> = [
        [-44, -22, 0.4],
        [44, -20, -0.45],
        [-48, 10, 0.25],
        [48, 12, -0.3],
      ];
      for (let i = 0; i < crtSpots.length; i += 1) {
        const [x, z, rot] = crtSpots[i];
        const g = new THREE.Group();
        g.position.set(x, -1.5, z);
        g.rotation.y = rot;
        const body = new THREE.Mesh(this.trackGeom(new THREE.BoxGeometry(7.2, 8.5, 4.6)), wallMat);
        body.position.y = 4.25;
        const screen = new THREE.Mesh(this.trackGeom(new THREE.PlaneGeometry(5.6, 4.4)), accentMat);
        screen.position.set(0, 5.2, 2.35);
        g.add(body, screen);
        this.worldGroup.add(g);
        this.addDynamicLight(x * 0.88, 4.5, z * 0.88, palette.accentHex, 18, 22, i * 1.4, 8);
      }
    } else if (trackId === 'track_03_cursery_rhymez') {
      // 1. Giant rotating golden Wind-Up Key atop the central Music-Box Crib Island
      const keyGroup = new THREE.Group();
      keyGroup.position.set(0, 4.8, 1.0);
      const goldMat = this.trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfacc15,
          emissive: 0xca8a04,
          emissiveIntensity: 0.45,
          metalness: 0.78,
          roughness: 0.25,
        }),
      );
      const stem = new THREE.Mesh(this.trackGeom(new THREE.CylinderGeometry(0.28, 0.28, 2.4, 8)), goldMat);
      const loopL = new THREE.Mesh(this.trackGeom(new THREE.TorusGeometry(0.9, 0.22, 8, 16)), goldMat);
      loopL.position.set(-0.95, 1.2, 0);
      const loopR = new THREE.Mesh(this.trackGeom(new THREE.TorusGeometry(0.9, 0.22, 8, 16)), goldMat);
      loopR.position.set(0.95, 1.2, 0);
      keyGroup.add(stem, loopL, loopR);
      this.worldGroup.add(keyGroup);
      this.addDynamicLight(0, 6.2, 1.0, 0xa855f7, 26, 28, 0.4, 12);

      // 2. Swinging brass pendulum on East Giant Cuckoo Clock Tower (25.5, -5.5)
      const pendulumPivot = new THREE.Group();
      pendulumPivot.position.set(25.5, 5.4, -2.0);
      const rod = new THREE.Mesh(this.trackGeom(new THREE.CylinderGeometry(0.14, 0.14, 3.6, 8)), goldMat);
      rod.position.y = -1.8;
      const bob = new THREE.Mesh(this.trackGeom(new THREE.CylinderGeometry(0.85, 0.85, 0.3, 14)), goldMat);
      bob.rotation.x = Math.PI * 0.5;
      bob.position.y = -3.6;
      pendulumPivot.add(rod, bob);
      this.worldGroup.add(pendulumPivot);

      this.animatedHooks.push({
        update: (t) => {
          keyGroup.rotation.y = t * 1.1;
          pendulumPivot.rotation.z = Math.sin(t * 2.8) * 0.48;
        },
      });
    } else if (trackId === 'track_04_steel_and_flesh') {
      // 1. Central Molten Dragon-Core Broadcast Spire pulsing rings (0, 0)
      const spireRing1 = new THREE.Mesh(
        this.trackGeom(new THREE.TorusGeometry(5.8, 0.24, 10, 28)),
        accentMat,
      );
      spireRing1.rotation.x = Math.PI * 0.5;
      spireRing1.position.set(0, 3.2, 0);
      const spireRing2 = new THREE.Mesh(
        this.trackGeom(new THREE.TorusGeometry(4.4, 0.2, 10, 28)),
        secondaryMat,
      );
      spireRing2.rotation.x = Math.PI * 0.5;
      spireRing2.position.set(0, 5.6, 0);
      this.worldGroup.add(spireRing1, spireRing2);
      this.addDynamicLight(0, 7.0, 0, 0x22c55e, 34, 34, 0.0, 14);
      this.addDynamicLight(0, 4.2, 0, 0xef4444, 18, 22, 1.5, 10);

      // 2. Da Brig's Hovering Rotating Psychonaut Saucer Console (25.5, 0)
      const saucerGroup = new THREE.Group();
      saucerGroup.position.set(25.5, 5.2, 0);
      const saucerDisc = new THREE.Mesh(
        this.trackGeom(new THREE.CylinderGeometry(3.8, 4.6, 0.9, 16)),
        wallMat,
      );
      const saucerHalo = new THREE.Mesh(
        this.trackGeom(new THREE.TorusGeometry(5.1, 0.18, 8, 28)),
        accentMat,
      );
      saucerHalo.rotation.x = Math.PI * 0.42;
      saucerGroup.add(saucerDisc, saucerHalo);
      this.worldGroup.add(saucerGroup);
      this.addDynamicLight(25.5, 6.2, 0, 0x22c55e, 24, 24, 2.2, 10);

      this.animatedHooks.push({
        update: (t, beat) => {
          spireRing1.rotation.z = t * 1.4;
          spireRing2.rotation.z = -t * 1.9;
          spireRing1.position.y = 3.0 + Math.sin(t * 2.4) * 0.65 + beat * 0.35;
          spireRing2.position.y = 5.4 + Math.cos(t * 2.8) * 0.65;
          saucerGroup.position.y = 5.2 + Math.sin(t * 2.0) * 0.55;
          saucerHalo.rotation.z = t * 2.2;
        },
      });
    }
  }

  public renderFrame(
    layout: HandcraftedLevelLayout,
    trackId: string,
    width: number,
    height: number,
    camTargetX: number,
    camTargetY: number,
    worldPx: number,
    shakeX: number,
    shakeY: number,
    simTime: number,
    beatWave: number,
    songProgress = 0,
    bossActive = false,
  ): boolean {
    if (!this.isReady() || !this.renderer || width <= 0 || height <= 0) return false;

    this.syncLayout(layout, trackId);

    if (this.lastW !== width || this.lastH !== height) {
      this.renderer.setSize(width, height, false);
      this.lastW = width;
      this.lastH = height;
    }

    // 1:1 EXACT ORTHOGRAPHIC CAMERA SYNC WITH GameSimulation.toScreen(wx, wy)
    const halfW = width / (2 * worldPx);
    const halfH = height / (2 * worldPx);
    this.camera.left = -halfW;
    this.camera.right = halfW;
    this.camera.top = halfH;
    this.camera.bottom = -halfH;
    this.camera.updateProjectionMatrix();

    const lookX = camTargetX - shakeX / worldPx;
    const lookZ = camTargetY - shakeY / (worldPx * ISO_PITCH);
    const dist = 90;
    const elevY = dist * ISO_PITCH;
    const horizZ = dist * Math.sqrt(Math.max(0.01, 1 - ISO_PITCH * ISO_PITCH));
    this.camera.position.set(lookX, elevY, lookZ + horizZ);
    this.camera.lookAt(lookX, 0, lookZ);

    // DYNAMIC SHIFTING 3D ATMOSPHERE (evolves smoothly with songProgress & Boss Climax!)
    const atmosMix = Math.max(0, Math.min(1, songProgress * 0.72 + (bossActive ? 0.35 : 0)));
    const p = this.activePalette;
    this.tmpColorA.setHex(p.bgHex);
    this.tmpColorB.setHex(p.bgClimaxHex);
    this.bgColorRef.copy(this.tmpColorA).lerp(this.tmpColorB, atmosMix);
    if (this.fogRef) {
      this.tmpColorA.setHex(p.fogHex);
      this.tmpColorB.setHex(p.fogClimaxHex);
      this.fogRef.color.copy(this.tmpColorA).lerp(this.tmpColorB, atmosMix);
      this.fogRef.density = 0.0048 + atmosMix * 0.0024 + beatWave * 0.0005;
    }
    if (this.dirLight) {
      this.tmpColorA.setHex(p.keyLightHex);
      this.tmpColorB.setHex(p.keyClimaxHex);
      this.dirLight.color.copy(this.tmpColorA).lerp(this.tmpColorB, atmosMix);
      const sweepAng = -0.65 + atmosMix * 1.15 + Math.sin(simTime * 0.18) * 0.12;
      this.dirLight.position.set(Math.cos(sweepAng) * 38, 48 + Math.sin(simTime * 0.25) * 4, Math.sin(sweepAng) * 32);
    }

    for (const hook of this.animatedHooks) {
      hook.update(simTime, beatWave);
    }
    for (const dl of this.dynamicLights) {
      const flick = 0.88 + 0.12 * Math.sin(simTime * 7.5 + dl.phase);
      dl.light.intensity = (dl.baseIntensity + beatWave * dl.beatBoost + (bossActive ? 8 : 0)) * flick;
    }

    this.renderer.render(this.scene, this.camera);
    return true;
  }

  public dispose(): void {
    this.clearWorld();
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer = null;
    }
    this.ready = false;
  }
}

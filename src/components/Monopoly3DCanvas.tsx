import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { BoardTile, PlayerState } from '../data/monopolyData.ts';
import { soundFX } from '../lib/soundEffects.ts';

interface Monopoly3DCanvasProps {
  tiles: BoardTile[];
  players: PlayerState[];
  currentTurnIndex: number;
  diceValue: number; // Single die 1..6
  isRolling: boolean;
  selectedTileId: number | null;
  onSelectTile: (tile: BoardTile) => void;
  cameraPreset: 'isometric' | 'top' | 'cinematic';
  isRotated90: boolean;
  onPawnWalkingChange?: (isWalking: boolean) => void;
}

export function getTileWorldCoords(tileIndex: number): { x: number; z: number; rotY: number } {
  const S = 1.48;
  const half = 2.5 * S; // 3.7
  const idx = ((tileIndex % 20) + 20) % 20;
  if (idx === 0) return { x: half, z: half, rotY: Math.PI / 4 };
  if (idx >= 1 && idx <= 4) {
    return { x: half - idx * S, z: half, rotY: 0 };
  }
  if (idx === 5) return { x: -half, z: half, rotY: -Math.PI / 4 };
  if (idx >= 6 && idx <= 9) {
    const t = idx - 5;
    return { x: -half, z: half - t * S, rotY: -Math.PI / 2 };
  }
  if (idx === 10) return { x: -half, z: -half, rotY: (-3 * Math.PI) / 4 };
  if (idx >= 11 && idx <= 14) {
    const t = idx - 10;
    return { x: -half + t * S, z: -half, rotY: Math.PI };
  }
  if (idx === 15) return { x: half, z: -half, rotY: (3 * Math.PI) / 4 };
  const t = idx - 15;
  return { x: half, z: -half + t * S, rotY: Math.PI / 2 };
}

function createWoodTableTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Rich warm mahogany wood planks matching reference photo
  const bg = ctx.createLinearGradient(0, 0, 1024, 1024);
  bg.addColorStop(0, '#4a2511');
  bg.addColorStop(0.5, '#5c2f16');
  bg.addColorStop(1, '#381a0a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 1024);

  // Wood grain streaks & plank seams
  for (let i = 0; i < 160; i++) {
    const y = (i / 160) * 1024;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(25, 10, 3, 0.16)' : 'rgba(180, 105, 50, 0.08)';
    ctx.fillRect(0, y, 1024, 3 + (i % 5));
  }
  for (let p = 1; p < 8; p++) {
    ctx.fillStyle = 'rgba(18, 7, 2, 0.45)';
    ctx.fillRect(0, p * 128, 1024, 4);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createTileTexture(tile: BoardTile, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Warm ivory marble tile base with high contrast
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#fff9ed');
  grad.addColorStop(0.5, '#f5ead6');
  grad.addColorStop(1, '#e2d1b5');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Outer dark bevel & inner gold border
  ctx.strokeStyle = '#8c6d46';
  ctx.lineWidth = 14;
  ctx.strokeRect(8, 8, 496, 496);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 5;
  ctx.strokeRect(20, 20, 472, 472);

  // Vivid color header ribbon for properties / utilities / chests
  if (tile.colorHex && tile.type !== 'go' && tile.type !== 'jail' && tile.type !== 'parking') {
    ctx.fillStyle = tile.colorHex;
    ctx.fillRect(20, 20, 472, 128);
    // Specular gloss bar
    ctx.fillStyle = 'rgba(255,255,255,0.32)';
    ctx.fillRect(20, 20, 472, 38);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(20, 134, 472, 14);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (tile.type === 'go') {
    ctx.save();
    ctx.translate(256, 256);
    ctx.rotate(-Math.PI / 4);
    ctx.fillStyle = '#1c1917';
    ctx.font = '900 124px Outfit, sans-serif';
    ctx.fillText('GO', 0, -55);

    // Bold crimson double arrow
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-155, 15, 310, 24);
    ctx.beginPath();
    ctx.moveTo(-190, 27);
    ctx.lineTo(-136, -10);
    ctx.lineTo(-136, 64);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(190, 27);
    ctx.lineTo(136, -10);
    ctx.lineTo(136, 64);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1c1917';
    ctx.font = '900 48px Outfit, sans-serif';
    ctx.fillText('Collect ₹ 200', 0, 96);
    ctx.restore();
  } else if (tile.type === 'jail') {
    ctx.fillStyle = '#111827';
    ctx.font = '900 76px Outfit, sans-serif';
    ctx.fillText('JAIL', 256, 415);
    ctx.lineWidth = 18;
    ctx.strokeStyle = '#111827';
    ctx.strokeRect(120, 80, 272, 248);
    for (let x = 174; x <= 338; x += 54) {
      ctx.beginPath();
      ctx.moveTo(x, 80);
      ctx.lineTo(x, 328);
      ctx.stroke();
    }
  } else if (tile.type === 'parking') {
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.roundRect(140, 105, 232, 120, 30);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(185, 225, 22, 0, Math.PI * 2);
    ctx.arc(327, 225, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.font = '900 58px Outfit, sans-serif';
    ctx.fillText(tile.id === 15 ? 'Free' : 'Royal', 256, 315);
    ctx.fillText(tile.id === 15 ? 'Parking' : 'Jackpot', 256, 385);
  } else if (tile.type === 'chance') {
    ctx.fillStyle = '#ea580c';
    ctx.font = '900 220px Outfit, sans-serif';
    ctx.fillText('?', 256, 268);
    ctx.fillStyle = '#111827';
    ctx.font = '900 52px Outfit, sans-serif';
    ctx.fillText('Chance', 256, 432);
  } else if (tile.type === 'chest') {
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(150, 175, 212, 132);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 16;
    ctx.strokeRect(150, 175, 212, 132);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(236, 220, 40, 42);
    ctx.fillStyle = '#111827';
    ctx.font = '900 46px Outfit, sans-serif';
    ctx.fillText('Community', 256, 372);
    ctx.fillText('Chest', 256, 430);
  } else if (tile.type === 'tax') {
    ctx.fillStyle = '#111827';
    ctx.font = '900 54px Outfit, sans-serif';
    ctx.fillText('Income', 256, 198);
    ctx.fillText('Tax', 256, 258);
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.arc(256, 338, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.font = '900 52px Outfit, sans-serif';
    ctx.fillText(`₹ ${tile.price}`, 256, 435);
  } else {
    ctx.fillStyle = '#111827';
    ctx.font = '900 54px Outfit, sans-serif';
    ctx.fillText(tile.shortName, 256, 240);

    // Price pill on tile
    ctx.fillStyle = 'rgba(180, 130, 50, 0.18)';
    ctx.beginPath();
    ctx.roundRect(110, 345, 292, 86, 20);
    ctx.fill();

    ctx.fillStyle = '#1c1917';
    ctx.font = '900 56px Outfit, sans-serif';
    ctx.fillText(`₹ ${tile.price}`, 256, 390);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

function createCenterLogoTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 1024, 512);

  const goldGrad = ctx.createLinearGradient(0, 60, 0, 460);
  goldGrad.addColorStop(0, '#fef08a');
  goldGrad.addColorStop(0.5, '#eab308');
  goldGrad.addColorStop(1, '#854d0e');

  ctx.fillStyle = goldGrad;
  ctx.beginPath();
  ctx.roundRect(64, 104, 896, 218, 40);
  ctx.fill();

  const redGrad = ctx.createLinearGradient(0, 120, 0, 305);
  redGrad.addColorStop(0, '#ef4444');
  redGrad.addColorStop(0.5, '#dc2626');
  redGrad.addColorStop(1, '#7f1d1d');
  ctx.fillStyle = redGrad;
  ctx.beginPath();
  ctx.roundRect(84, 122, 856, 182, 28);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 132px Outfit, sans-serif';
  ctx.fillStyle = '#450a0a';
  ctx.fillText('MONOPOLY', 512, 224);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('MONOPOLY', 512, 214);

  ctx.fillStyle = goldGrad;
  ctx.beginPath();
  ctx.roundRect(262, 294, 500, 124, 26);
  ctx.fill();

  ctx.fillStyle = '#261202';
  ctx.beginPath();
  ctx.roundRect(278, 308, 468, 96, 20);
  ctx.fill();

  ctx.font = '900 72px Outfit, sans-serif';
  ctx.fillStyle = '#fde047';
  ctx.fillText('DELUXE', 512, 358);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createBuildingWindowTexture(baseColorHex: string, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseColorHex;
  ctx.fillRect(0, 0, 256, 512);

  // Warm glowing skyscraper windows
  for (let row = 0; row < 10; row++) {
    for (let col = 0; col < 4; col++) {
      const lit = (row * 3 + col) % 5 !== 0;
      ctx.fillStyle = lit ? '#fef08a' : 'rgba(15, 23, 42, 0.55)';
      ctx.fillRect(24 + col * 56, 28 + row * 46, 36, 28);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createDieFaceTexture(pips: number, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createRadialGradient(128, 128, 20, 128, 128, 170);
  bg.addColorStop(0, '#ffffff');
  bg.addColorStop(1, '#e2e8f0');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 242, 242);

  ctx.fillStyle = pips === 1 ? '#dc2626' : '#0f172a';
  const r = pips === 1 ? 34 : 24;
  const positions: Record<number, [number, number][]> = {
    1: [[128, 128]],
    2: [
      [70, 70],
      [186, 186],
    ],
    3: [
      [64, 64],
      [128, 128],
      [192, 192],
    ],
    4: [
      [70, 70],
      [186, 70],
      [70, 186],
      [186, 186],
    ],
    5: [
      [68, 68],
      [188, 68],
      [128, 128],
      [68, 188],
      [188, 188],
    ],
    6: [
      [70, 60],
      [186, 60],
      [70, 128],
      [186, 128],
      [70, 196],
      [186, 196],
    ],
  };

  (positions[pips] || positions[1]).forEach(([x, y]) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

// In Three.js BoxGeometry material order is:
// [0: +X (face 1), 1: -X (face 2), 2: +Y TOP (face 3), 3: -Y BOTTOM (face 4), 4: +Z (face 5), 5: -Z (face 6)]
// To make face `val` (1..6) point straight UP (+Y), we rotate the die mesh to these exact Euler angles:
function getTopFaceEulerForDieValue(val: number): [number, number, number] {
  switch (val) {
    case 1: // +X -> +Y
      return [0, 0, Math.PI / 2];
    case 2: // -X -> +Y
      return [0, 0, -Math.PI / 2];
    case 3: // +Y -> +Y
      return [0, 0, 0];
    case 4: // -Y -> +Y
      return [Math.PI, 0, 0];
    case 5: // +Z -> +Y
      return [-Math.PI / 2, 0, 0];
    case 6: // -Z -> +Y
      return [Math.PI / 2, 0, 0];
    default:
      return [0, 0, 0];
  }
}

interface PawnWalkerState {
  currentTile: number;
  fromTile: number;
  toTile: number | null;
  stepProgress: number;
  queue: number[];
}

export const Monopoly3DCanvas: React.FC<Monopoly3DCanvasProps> = ({
  tiles,
  players,
  currentTurnIndex,
  diceValue,
  isRolling,
  onSelectTile,
  cameraPreset,
  isRotated90,
  onPawnWalkingChange,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  const tilesRef = useRef<BoardTile[]>(tiles);
  const playersRef = useRef<PlayerState[]>(players);
  const diceValueRef = useRef<number>(diceValue);
  const isRollingRef = useRef<boolean>(isRolling);
  const currentTurnRef = useRef<number>(currentTurnIndex);
  const onSelectTileRef = useRef(onSelectTile);
  const cameraPresetRef = useRef(cameraPreset);
  const isRotated90Ref = useRef(isRotated90);
  const onPawnWalkingChangeRef = useRef(onPawnWalkingChange);

  // Per-pawn step-by-step tile walker states so goti walks box-by-box around the board perimeter
  const walkersRef = useRef<PawnWalkerState[]>(
    players.map((p) => ({
      currentTile: p.position,
      fromTile: p.position,
      toTile: null,
      stepProgress: 0,
      queue: [],
    }))
  );

  // Enqueue intermediate tiles whenever a player's server position advances
  useEffect(() => {
    players.forEach((p, idx) => {
      const walker = walkersRef.current[idx];
      if (!walker) return;
      const lastPlannedTile =
        walker.queue.length > 0
          ? walker.queue[walker.queue.length - 1]
          : walker.toTile !== null
            ? walker.toTile
            : walker.currentTile;

      if (p.position !== lastPlannedTile) {
        let cur = lastPlannedTile;
        let safety = 0;
        while (cur !== p.position && safety < 25) {
          cur = (cur + 1) % 20;
          walker.queue.push(cur);
          safety++;
        }
      }
    });
  }, [players]);

  tilesRef.current = tiles;
  playersRef.current = players;
  diceValueRef.current = diceValue;
  isRollingRef.current = isRolling;
  currentTurnRef.current = currentTurnIndex;
  onSelectTileRef.current = onSelectTile;
  cameraPresetRef.current = cameraPreset;
  isRotated90Ref.current = isRotated90;
  onPawnWalkingChangeRef.current = onPawnWalkingChange;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const getLogicalSize = () => {
      const w = container.offsetWidth || window.innerWidth;
      const h = container.offsetHeight || window.innerHeight;
      return { width: Math.max(320, w), height: Math.max(240, h) };
    };

    const { width, height } = getLogicalSize();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x22120a);
    scene.fog = new THREE.FogExp2(0x22120a, 0.014);

    // Close-up isometric camera framing the board tightly like the reference photo
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 140);

    // Custom spherical orbit state so touch-drag works in both normal and 90°-rotated landscape mode
    const orbitState = {
      theta: Math.PI / 4, // 45 deg (looking straight from GO corner)
      phi: 0.82, // Elevation angle
      radius: 14.2,
      targetTheta: Math.PI / 4,
      targetPhi: 0.82,
      targetRadius: 14.2,
      targetY: 0.18,
    };

    const applyPresetToOrbit = (preset: 'isometric' | 'top' | 'cinematic', aspect: number) => {
      const zoomScale = aspect < 1.25 ? 1.25 : 1.0;
      if (preset === 'top') {
        orbitState.targetTheta = Math.PI / 4;
        orbitState.targetPhi = 0.22;
        orbitState.targetRadius = 15.8 * zoomScale;
      } else if (preset === 'cinematic') {
        orbitState.targetTheta = Math.PI / 4 + 0.18;
        orbitState.targetPhi = 0.96;
        orbitState.targetRadius = 12.8 * zoomScale;
      } else {
        // Default tight isometric view matching the reference image
        orbitState.targetTheta = Math.PI / 4;
        orbitState.targetPhi = 0.84;
        orbitState.targetRadius = 13.6 * zoomScale;
      }
    };

    applyPresetToOrbit(cameraPresetRef.current, width / height);
    orbitState.theta = orbitState.targetTheta;
    orbitState.phi = orbitState.targetPhi;
    orbitState.radius = orbitState.targetRadius;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Studio Environment Reflection
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // Warm Golden Interior Studio Lighting matching reference image
    const hemiLight = new THREE.HemisphereLight(0xffe4b5, 0x3b1d0e, 0.72);
    hemiLight.position.set(0, 20, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff0c8, 1.55);
    keyLight.position.set(7, 15, 9);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    const d = 8.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf59e0b, 0.55);
    rimLight.position.set(-9, 8, -9);
    scene.add(rimLight);

    // Rich Mahogany Wood Tabletop & Beveled Board Frame
    const tableGroup = new THREE.Group();
    const woodTex = createWoodTableTexture(maxAniso);
    const tableMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.34,
      metalness: 0.08,
    });
    const tableMesh = new THREE.Mesh(new THREE.BoxGeometry(32, 0.6, 32), tableMat);
    tableMesh.position.y = -0.52;
    tableMesh.receiveShadow = true;
    tableGroup.add(tableMesh);

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x6b3a1e,
      roughness: 0.3,
      metalness: 0.18,
    });
    const frameMesh = new THREE.Mesh(new THREE.BoxGeometry(9.65, 0.44, 9.65), frameMat);
    frameMesh.position.y = -0.12;
    frameMesh.receiveShadow = true;
    frameMesh.castShadow = true;
    tableGroup.add(frameMesh);

    const goldTrimMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.2,
      metalness: 0.88,
    });
    const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(9.22, 0.46, 9.22), goldTrimMat);
    goldTrim.position.y = -0.11;
    tableGroup.add(goldTrim);

    // 3D Potted Tropical Houseplants on the wooden table corners outside the board (matching reference image!)
    const plantCorners = [
      { x: 0.2, z: 7.4 }, // Left of GO corner in isometric screen space
      { x: 7.4, z: 0.2 }, // Right of GO corner in isometric screen space
      { x: -6.4, z: -2.2 }, // Back-left
      { x: -2.2, z: -6.4 }, // Back-right
    ];
    const potMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.5, metalness: 0.1 });
    const plantLeafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.45 });
    plantCorners.forEach((pc) => {
      const potGroup = new THREE.Group();
      potGroup.position.set(pc.x, -0.22, pc.z);
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.36, 0.62, 16), potMat);
      pot.position.y = 0.31;
      pot.castShadow = true;
      potGroup.add(pot);

      for (let l = 0; l < 7; l++) {
        const angle = (l / 7) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), plantLeafMat);
        leaf.scale.set(1.6, 0.35, 0.65);
        leaf.position.set(Math.cos(angle) * 0.42, 0.72 + (l % 2) * 0.14, Math.sin(angle) * 0.42);
        leaf.rotation.y = -angle;
        leaf.rotation.z = -0.35;
        leaf.castShadow = true;
        potGroup.add(leaf);
      }
      tableGroup.add(potGroup);
    });

    scene.add(tableGroup);

    // 20 3D Board Tiles + Glowing Step Highlight Pad
    const tileMeshes: THREE.Mesh[] = [];
    const tileClickables: THREE.Object3D[] = [];
    const buildingGroups = new Map<number, THREE.Group>();

    const tileSideMat = new THREE.MeshStandardMaterial({
      color: 0xcabaa1,
      roughness: 0.4,
      metalness: 0.1,
    });

    tilesRef.current.forEach((tile) => {
      const coords = getTileWorldCoords(tile.id);
      const tex = createTileTexture(tile, maxAniso);
      const topMat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.25,
        metalness: 0.05,
      });

      const isCorner = tile.id % 5 === 0;
      const tileGeo = new THREE.BoxGeometry(isCorner ? 1.44 : 1.38, 0.26, isCorner ? 1.44 : 1.38);
      const materials = [tileSideMat, tileSideMat, topMat, tileSideMat, tileSideMat, tileSideMat];

      const mesh = new THREE.Mesh(tileGeo, materials);
      mesh.position.set(coords.x, 0.13, coords.z);
      mesh.rotation.y = isCorner ? 0 : coords.rotY;
      mesh.receiveShadow = true;
      mesh.castShadow = true;
      mesh.userData = { tileId: tile.id };
      scene.add(mesh);
      tileMeshes.push(mesh);
      tileClickables.push(mesh);

      // Raised 3D Glowing Color Strip Curb along inner edge of tile (like the reference image!)
      if (tile.colorHex) {
        const curbMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(tile.colorHex),
          emissive: new THREE.Color(tile.colorHex),
          emissiveIntensity: 0.35,
          roughness: 0.2,
          metalness: 0.3,
        });
        const curbMesh = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.07, 0.16), curbMat);
        const inward = 0.81;
        curbMesh.position.set(coords.x * inward, 0.27, coords.z * inward);
        curbMesh.rotation.y = coords.rotY;
        scene.add(curbMesh);
      }

      const bGroup = new THREE.Group();
      const inwardFactor = 0.77;
      bGroup.position.set(coords.x * inwardFactor, 0.28, coords.z * inwardFactor);
      bGroup.rotation.y = coords.rotY;
      scene.add(bGroup);
      buildingGroups.set(tile.id, bGroup);
    });

    // Golden Step Highlight Pad that lights up under the active stepping box
    const stepHighlightPad = new THREE.Mesh(
      new THREE.RingGeometry(0.46, 0.66, 4),
      new THREE.MeshBasicMaterial({
        color: 0xfde047,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.0,
      })
    );
    stepHighlightPad.rotation.x = -Math.PI / 2;
    stepHighlightPad.rotation.z = Math.PI / 4;
    stepHighlightPad.position.y = 0.275;
    scene.add(stepHighlightPad);

    // Miniature 3D City Park Centerpiece
    const cityGroup = new THREE.Group();

    const parkTurf = new THREE.Mesh(
      new THREE.BoxGeometry(5.85, 0.26, 5.85),
      new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.7, metalness: 0.05 })
    );
    parkTurf.position.y = 0.13;
    parkTurf.receiveShadow = true;
    cityGroup.add(parkTurf);

    const plazaMesh = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 0.28, 5.2),
      new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.55, metalness: 0.12 })
    );
    plazaMesh.position.y = 0.135;
    plazaMesh.receiveShadow = true;
    cityGroup.add(plazaMesh);

    const innerLawn = new THREE.Mesh(
      new THREE.BoxGeometry(4.65, 0.3, 4.65),
      new THREE.MeshStandardMaterial({ color: 0x388e3c, roughness: 0.65, metalness: 0.04 })
    );
    innerLawn.position.y = 0.14;
    innerLawn.receiveShadow = true;
    cityGroup.add(innerLawn);

    // Glowing Cyan 3D Fountain behind GO corner
    const fountainGroup = new THREE.Group();
    fountainGroup.position.set(1.62, 0.29, 1.62);
    const basinMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.25, metalness: 0.2 });
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.85,
      roughness: 0.1,
      metalness: 0.3,
    });
    const outerBasin = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.75, 0.2, 24), basinMat);
    outerBasin.position.y = 0.1;
    fountainGroup.add(outerBasin);

    const waterPool = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.22, 24), waterMat);
    waterPool.position.y = 0.11;
    fountainGroup.add(waterPool);

    const centerPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 0.48, 16), basinMat);
    centerPillar.position.y = 0.25;
    fountainGroup.add(centerPillar);

    const waterJet = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.48, 16), waterMat);
    waterJet.position.y = 0.55;
    fountainGroup.add(waterJet);
    cityGroup.add(fountainGroup);

    // Textured Skyscrapers with Glowing Windows
    const buildingConfigs = [
      { x: -1.1, z: -1.1, w: 0.85, h: 2.15, d: 0.85, hex: '#2563eb', roofColor: 0xf59e0b },
      { x: -0.05, z: -1.35, w: 0.78, h: 1.8, d: 0.78, hex: '#0284c7', roofColor: 0xe2e8f0 },
      { x: -1.35, z: 0.1, w: 0.82, h: 1.6, d: 0.82, hex: '#ea580c', roofColor: 0xfde047 },
      { x: 1.15, z: -0.95, w: 0.88, h: 1.45, d: 0.88, hex: '#7c3aed', roofColor: 0xfef08a },
      { x: -0.85, z: 1.15, w: 0.92, h: 1.4, d: 0.78, hex: '#db2777', roofColor: 0xfde047 },
    ];

    buildingConfigs.forEach((b) => {
      const bTower = new THREE.Group();
      bTower.position.set(b.x, 0.29, b.z);

      const winTex = createBuildingWindowTexture(b.hex, maxAniso);
      const bodyMesh = new THREE.Mesh(
        new THREE.BoxGeometry(b.w, b.h, b.d),
        new THREE.MeshStandardMaterial({ map: winTex, roughness: 0.28, metalness: 0.35 })
      );
      bodyMesh.position.y = b.h / 2;
      bodyMesh.castShadow = true;
      bodyMesh.receiveShadow = true;
      bTower.add(bodyMesh);

      const tierMesh = new THREE.Mesh(
        new THREE.BoxGeometry(b.w * 0.74, 0.28, b.d * 0.74),
        new THREE.MeshStandardMaterial({ color: b.roofColor, roughness: 0.22, metalness: 0.78 })
      );
      tierMesh.position.y = b.h + 0.14;
      tierMesh.castShadow = true;
      bTower.add(tierMesh);

      const spireMesh = new THREE.Mesh(new THREE.ConeGeometry(b.w * 0.24, 0.45, 8), goldTrimMat);
      spireMesh.position.y = b.h + 0.48;
      bTower.add(spireMesh);

      cityGroup.add(bTower);
    });

    // Park Trees & Warm Glowing Street Lamps
    const treePositions = [
      [0.35, 1.75],
      [1.75, 0.35],
      [-1.75, 1.4],
      [1.55, -1.65],
      [-1.7, -1.7],
      [0.85, -1.75],
      [-1.8, -0.6],
      [1.8, -0.35],
    ];
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5d4037, roughness: 0.85 });
    const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.55 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x66bb6a, roughness: 0.5 });
    const lampBulbMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.8,
      roughness: 0.1,
    });

    treePositions.forEach(([tx, tz], i) => {
      const tree = new THREE.Group();
      tree.position.set(tx, 0.29, tz);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.34, 8), trunkMat);
      trunk.position.y = 0.17;
      tree.add(trunk);

      const canopy1 = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 12), i % 2 === 0 ? leafMat1 : leafMat2);
      canopy1.position.y = 0.44;
      canopy1.castShadow = true;
      tree.add(canopy1);

      const canopy2 = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), leafMat2);
      canopy2.position.set(0.08, 0.62, 0.06);
      tree.add(canopy2);

      if (i % 2 === 0) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.5, 8), goldTrimMat);
        post.position.set(0.28, 0.25, 0.22);
        tree.add(post);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), lampBulbMat);
        bulb.position.set(0.28, 0.52, 0.22);
        tree.add(bulb);
      }

      cityGroup.add(tree);
    });

    // Center 3D Crowned "MONOPOLY DELUXE" Emblem Billboard
    const emblemGroup = new THREE.Group();
    emblemGroup.position.set(0.25, 1.48, 0.25);
    emblemGroup.rotation.y = Math.PI / 4;
    emblemGroup.rotation.x = -0.35;

    const logoTex = createCenterLogoTexture(maxAniso);
    const logoPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.85, 1.92),
      new THREE.MeshBasicMaterial({ map: logoTex, transparent: true, depthWrite: false })
    );
    emblemGroup.add(logoPlane);

    const crownGroup = new THREE.Group();
    crownGroup.position.set(0, 0.74, 0.05);
    const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.3, 0.24, 16), goldTrimMat);
    crownGroup.add(crownBase);
    for (let s = 0; s < 5; s++) {
      const angle = (s / 5) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 8), goldTrimMat);
      spike.position.set(Math.cos(angle) * 0.28, 0.22, Math.sin(angle) * 0.28);
      crownGroup.add(spike);
    }
    emblemGroup.add(crownGroup);
    cityGroup.add(emblemGroup);

    scene.add(cityGroup);

    // 4 Multi-Part Glowing 3D Player Pawns (Goti)
    const pawnGroups: THREE.Group[] = [];
    const pawnOffsets = [
      { dx: -0.18, dz: -0.18 },
      { dx: 0.18, dz: -0.18 },
      { dx: -0.18, dz: 0.18 },
      { dx: 0.18, dz: 0.18 },
    ];

    playersRef.current.forEach((player, idx) => {
      const pGroup = new THREE.Group();
      const pColor = new THREE.Color(player.colorHex);

      const pawnMat = new THREE.MeshPhysicalMaterial({
        color: pColor,
        roughness: 0.12,
        metalness: 0.28,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      });

      // Dual neon halo rings under each goti matching the reference image
      const haloOuter = new THREE.Mesh(
        new THREE.RingGeometry(0.34, 0.48, 32),
        new THREE.MeshBasicMaterial({ color: pColor, side: THREE.DoubleSide })
      );
      haloOuter.rotation.x = -Math.PI / 2;
      haloOuter.position.y = 0.02;
      pGroup.add(haloOuter);

      const haloInner = new THREE.Mesh(
        new THREE.RingGeometry(0.24, 0.31, 32),
        new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
      );
      haloInner.rotation.x = -Math.PI / 2;
      haloInner.position.y = 0.025;
      pGroup.add(haloInner);

      const baseMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.33, 0.18, 24), pawnMat);
      baseMesh.position.y = 0.09;
      baseMesh.castShadow = true;
      pGroup.add(baseMesh);

      const collarMesh = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.04, 12, 24), goldTrimMat);
      collarMesh.rotation.x = Math.PI / 2;
      collarMesh.position.y = 0.19;
      pGroup.add(collarMesh);

      const stemMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.23, 0.52, 24), pawnMat);
      stemMesh.position.y = 0.45;
      stemMesh.castShadow = true;
      pGroup.add(stemMesh);

      const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 24), pawnMat);
      headMesh.position.y = 0.79;
      headMesh.castShadow = true;
      pGroup.add(headMesh);

      const startCoords = getTileWorldCoords(player.position);
      const off = pawnOffsets[idx % 4];
      pGroup.position.set(startCoords.x + off.dx, 0.25, startCoords.z + off.dz);
      scene.add(pGroup);
      pawnGroups.push(pGroup);
    });

    // SINGLE 3D Die Mesh (1 to 6) with exact face orientation
    const dieMaterials = [1, 2, 3, 4, 5, 6].map(
      (n) =>
        new THREE.MeshStandardMaterial({
          map: createDieFaceTexture(n, maxAniso),
          roughness: 0.18,
          metalness: 0.06,
        })
    );
    const singleDieGeo = new THREE.BoxGeometry(0.72, 0.72, 0.72);
    const singleDieMesh = new THREE.Mesh(singleDieGeo, dieMaterials);
    singleDieMesh.castShadow = true;
    singleDieMesh.position.set(2.55, 0.62, 2.55);
    scene.add(singleDieMesh);

    // 3D Houses & Hotels on owned tiles
    const houseGeo = new THREE.BoxGeometry(0.22, 0.2, 0.22);
    const houseRoofGeo = new THREE.ConeGeometry(0.19, 0.15, 4);
    const houseMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.3, metalness: 0.2 });
    const hotelGeo = new THREE.BoxGeometry(0.36, 0.38, 0.28);
    const hotelMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.25, metalness: 0.35 });

    let lastBuildingsSignature = '';
    function syncTileBuildings() {
      const sig = tilesRef.current.map((t) => `${t.id}:${t.houses}:${t.ownerId || ''}`).join('|');
      if (sig === lastBuildingsSignature) return;
      lastBuildingsSignature = sig;

      tilesRef.current.forEach((tile) => {
        const grp = buildingGroups.get(tile.id);
        if (!grp) return;
        while (grp.children.length > 0) {
          grp.remove(grp.children[0]);
        }
        if (tile.houses >= 5) {
          const hotel = new THREE.Group();
          const base = new THREE.Mesh(hotelGeo, hotelMat);
          base.position.y = 0.19;
          base.castShadow = true;
          hotel.add(base);
          const roof = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.08, 0.32), goldTrimMat);
          roof.position.y = 0.41;
          hotel.add(roof);
          grp.add(hotel);
        } else if (tile.houses > 0) {
          for (let h = 0; h < tile.houses; h++) {
            const hUnit = new THREE.Group();
            const offset = (h - (tile.houses - 1) / 2) * 0.28;
            hUnit.position.x = offset;
            const box = new THREE.Mesh(houseGeo, houseMat);
            box.position.y = 0.1;
            box.castShadow = true;
            hUnit.add(box);
            const roof = new THREE.Mesh(houseRoofGeo, houseMat);
            roof.position.y = 0.27;
            roof.rotation.y = Math.PI / 4;
            hUnit.add(roof);
            grp.add(hUnit);
          }
        }
      });
    }

    // Rotation-aware Pointer Coordinate Mapper (works identically whether normal 0deg or rotated +90deg landscape!)
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let isDragging = false;
    let pointerDownUV = { u: 0, v: 0 };
    let prevPointerUV = { u: 0, v: 0 };

    const getNormalizedUV = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (isRotated90Ref.current) {
        // Canvas is rotated +90deg clockwise: local X runs along +clientY, local Y runs along -clientX
        const u = (e.clientY - rect.top) / Math.max(1, rect.height);
        const v = (rect.right - e.clientX) / Math.max(1, rect.width);
        return { u, v };
      }
      const u = (e.clientX - rect.left) / Math.max(1, rect.width);
      const v = (e.clientY - rect.top) / Math.max(1, rect.height);
      return { u, v };
    };

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      const uv = getNormalizedUV(e);
      pointerDownUV = uv;
      prevPointerUV = uv;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const uv = getNormalizedUV(e);
      const du = uv.u - prevPointerUV.u;
      const dv = uv.v - prevPointerUV.v;
      prevPointerUV = uv;

      orbitState.targetTheta -= du * 2.6;
      orbitState.targetPhi = THREE.MathUtils.clamp(orbitState.targetPhi - dv * 1.8, 0.25, 1.25);
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      const uv = getNormalizedUV(e);
      const dragDist = Math.hypot(uv.u - pointerDownUV.u, uv.v - pointerDownUV.v);
      if (dragDist > 0.03) return; // User orbited camera, not a tap

      mouse.x = uv.u * 2 - 1;
      mouse.y = -(uv.v * 2 - 1);

      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(tileClickables, false);
      if (hits.length > 0) {
        const hitTileId = hits[0].object.userData?.tileId;
        if (typeof hitTileId === 'number') {
          const found = tilesRef.current.find((t) => t.id === hitTileId);
          if (found) {
            onSelectTileRef.current(found);
          }
        }
      }
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      orbitState.targetRadius = THREE.MathUtils.clamp(
        orbitState.targetRadius + e.deltaY * 0.008,
        8.5,
        24
      );
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('wheel', handleWheel, { passive: false });

    const handleResize = () => {
      const sz = getLogicalSize();
      camera.aspect = sz.width / sz.height;
      camera.updateProjectionMatrix();
      renderer.setSize(sz.width, sz.height);
      applyPresetToOrbit(cameraPresetRef.current, sz.width / sz.height);
    };
    window.addEventListener('resize', handleResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let lastCameraPreset = cameraPresetRef.current;
    let lastRotatedState = isRotated90Ref.current;
    let lastWalkingReported = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync && gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();

      if (isRotated90Ref.current !== lastRotatedState) {
        lastRotatedState = isRotated90Ref.current;
        handleResize();
      }

      syncTileBuildings();

      // Step-by-step box-walking animation for every pawn (ek-ek box se gujre!)
      let anyPawnWalking = false;
      const STEP_DURATION = 0.25; // 250ms per single box hop

      playersRef.current.forEach((_player, idx) => {
        const pGroup = pawnGroups[idx];
        const walker = walkersRef.current[idx];
        if (!pGroup || !walker) return;
        const off = pawnOffsets[idx % 4];

        // Start next step in queue if idle
        if (walker.toTile === null && walker.queue.length > 0) {
          walker.fromTile = walker.currentTile;
          walker.toTile = walker.queue.shift()!;
          walker.stepProgress = 0;
          soundFX.playPawnStep(walker.toTile);
        }

        if (walker.toTile !== null) {
          anyPawnWalking = true;
          walker.stepProgress += delta / STEP_DURATION;

          const fromCoords = getTileWorldCoords(walker.fromTile);
          const toCoords = getTileWorldCoords(walker.toTile);

          if (walker.stepProgress >= 1) {
            walker.currentTile = walker.toTile;
            walker.fromTile = walker.toTile;
            walker.toTile = null;
            walker.stepProgress = 0;
            pGroup.position.set(toCoords.x + off.dx, 0.25, toCoords.z + off.dz);

            // Flash golden step highlight ring on landed box
            stepHighlightPad.position.x = toCoords.x;
            stepHighlightPad.position.z = toCoords.z;
            (stepHighlightPad.material as THREE.MeshBasicMaterial).opacity = 0.9;
          } else {
            const t = walker.stepProgress;
            const curX = THREE.MathUtils.lerp(fromCoords.x, toCoords.x, t) + off.dx;
            const curZ = THREE.MathUtils.lerp(fromCoords.z, toCoords.z, t) + off.dz;
            const jumpArc = Math.sin(t * Math.PI) * 0.72; // High visible parabolic hop from box to box
            pGroup.position.set(curX, 0.25 + jumpArc, curZ);

            stepHighlightPad.position.x = toCoords.x;
            stepHighlightPad.position.z = toCoords.z;
            (stepHighlightPad.material as THREE.MeshBasicMaterial).opacity = 0.65;
          }
        } else {
          // Idle on currentTile
          const coords = getTileWorldCoords(walker.currentTile);
          const isActiveTurn = currentTurnRef.current === idx;
          const activeBob = isActiveTurn ? Math.abs(Math.sin(elapsed * 4.0)) * 0.14 : 0;
          pGroup.position.set(coords.x + off.dx, 0.25 + activeBob, coords.z + off.dz);
        }
      });

      if (!anyPawnWalking) {
        const mat = stepHighlightPad.material as THREE.MeshBasicMaterial;
        mat.opacity = THREE.MathUtils.damp(mat.opacity, 0, 5, delta);
      }

      if (anyPawnWalking !== lastWalkingReported) {
        lastWalkingReported = anyPawnWalking;
        onPawnWalkingChangeRef.current?.(anyPawnWalking);
      }

      // Fountain & Center Emblem idle animation
      waterJet.scale.y = 0.92 + Math.sin(elapsed * 5.5) * 0.14;
      emblemGroup.position.y = 1.48 + Math.sin(elapsed * 2.2) * 0.04;

      // Single 3D Die Animation (1 to 6)
      if (isRollingRef.current) {
        singleDieMesh.position.y = 1.35 + Math.abs(Math.sin(elapsed * 18)) * 0.75;
        singleDieMesh.rotation.x += delta * 16;
        singleDieMesh.rotation.y += delta * 14;
        singleDieMesh.rotation.z += delta * 12;
      } else {
        singleDieMesh.position.y = THREE.MathUtils.damp(singleDieMesh.position.y, 0.62, 10, delta);
        const [rx, ry, rz] = getTopFaceEulerForDieValue(diceValueRef.current || 1);
        singleDieMesh.rotation.x = THREE.MathUtils.damp(singleDieMesh.rotation.x, rx, 12, delta);
        singleDieMesh.rotation.y = THREE.MathUtils.damp(singleDieMesh.rotation.y, ry, 12, delta);
        singleDieMesh.rotation.z = THREE.MathUtils.damp(singleDieMesh.rotation.z, rz, 12, delta);
      }

      // Camera Preset & Smooth Spherical Orbit Damping
      if (cameraPresetRef.current !== lastCameraPreset) {
        lastCameraPreset = cameraPresetRef.current;
        const sz = getLogicalSize();
        applyPresetToOrbit(lastCameraPreset, sz.width / sz.height);
      }

      orbitState.theta = THREE.MathUtils.damp(orbitState.theta, orbitState.targetTheta, 7, delta);
      orbitState.phi = THREE.MathUtils.damp(orbitState.phi, orbitState.targetPhi, 7, delta);
      orbitState.radius = THREE.MathUtils.damp(orbitState.radius, orbitState.targetRadius, 7, delta);

      camera.position.x = orbitState.radius * Math.sin(orbitState.phi) * Math.sin(orbitState.theta);
      camera.position.y = orbitState.radius * Math.cos(orbitState.phi);
      camera.position.z = orbitState.radius * Math.sin(orbitState.phi) * Math.cos(orbitState.theta);
      camera.lookAt(0, orbitState.targetY, 0);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('wheel', handleWheel);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="relative w-full h-full select-none overflow-hidden"
      aria-label="3D Monopoly Deluxe Isometric Game Board"
    />
  );
};

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowLeft, Coins, Flame, Heart, HelpCircle, MousePointer2, RefreshCw } from 'lucide-react';
import {
  KEELUNG_FOODS,
  SPECIAL_ORE_MAP,
  WEAPON_MAP,
  getMonsterForDistrict,
} from '../data/craftingAndMonsters';
import { COAL_GRADE_MAP, getTotalCoalCount, getTotalCoalValue } from '../data/economy';
import { CoalGradeId, FoodItemId, MineSite, SpecialOreId, WeaponId } from '../types/game';
import { sound } from '../utils/sound';
import { Active3DMonster, createVoxelMonsterEntity } from '../utils/voxelMonsters';

type BlockType =
  | 'bedrock'
  | 'stone'
  | 'shale'
  | 'timber'
  | 'raw_coal'
  | 'shidi_bright'
  | 'mushan_coking'
  | 'golden_coke'
  | 'rift_crystal'
  | 'black_steel'
  | 'sulfur_ember'
  | 'thunder_magnetite'
  | 'keelung_jade'
  | 'torch';

type HotbarTool = 'pickaxe' | 'weapon' | 'torch' | 'timber';

interface VoxelMine3DModalProps {
  mine: MineSite;
  initialHotbar?: HotbarTool;
  hp: number;
  maxHp: number;
  coalInventory: Record<CoalGradeId, number>;
  specialOres: Record<SpecialOreId, number>;
  foodInventory: Record<FoodItemId, number>;
  potionsCount: number;
  equippedWeaponId: WeaponId;
  hasTurboPickaxe: boolean;
  hasJadeAmulet: boolean;
  onMineCoal: (gradeId: CoalGradeId) => void;
  onMineSpecialOre: (oreId: SpecialOreId) => void;
  onPlayerDamaged: (damage: number) => void;
  onMonsterKilled: (rewardMoney: number, droppedOres: SpecialOreId[]) => void;
  onEatFood: (foodId: FoodItemId) => void;
  onUsePotion: () => void;
  onOpenCrafting: () => void;
  onOpenFoodShop: () => void;
  onClose: () => void;
}

const BLOCK_INFO: Record<
  BlockType,
  {
    label: string;
    hardness: number;
    coalDrop?: CoalGradeId;
    specialDrop?: SpecialOreId;
    baseColor: string;
    speckColor?: string;
    emissive?: string;
  }
> = {
  bedrock: { label: '深層基岩（不可開鑿）', hardness: 999, baseColor: '#1f242c', speckColor: '#0f1318' },
  stone: { label: '基隆砂岩壁', hardness: 2, baseColor: '#64748b', speckColor: '#475569' },
  shale: { label: '基隆含煤頁岩', hardness: 2, baseColor: '#475569', speckColor: '#334155' },
  timber: { label: '相思木坑架', hardness: 2, baseColor: '#854d0e', speckColor: '#5c3309' },
  raw_coal: {
    label: '🪨 基隆生煤礦脈 ($45)',
    hardness: 2,
    coalDrop: 'raw_coal',
    baseColor: '#4b5563',
    speckColor: '#111827',
  },
  shidi_bright: {
    label: '⬛ 石底層亮煤礦脈 ($80)',
    hardness: 3,
    coalDrop: 'shidi_bright',
    baseColor: '#334155',
    speckColor: '#0ea5e9',
  },
  mushan_coking: {
    label: '✨ 木山層頂級煉焦煤 ($135)',
    hardness: 3,
    coalDrop: 'mushan_coking',
    baseColor: '#292524',
    speckColor: '#f59e0b',
  },
  golden_coke: {
    label: '💎 百年銀灰焦炭結晶 ($220)',
    hardness: 4,
    coalDrop: 'golden_coke',
    baseColor: '#312e81',
    speckColor: '#e879f9',
  },
  rift_crystal: {
    label: '🌀 折光界石礦脈（合成任意門！）',
    hardness: 4,
    specialDrop: 'rift_crystal',
    baseColor: '#3b0764',
    speckColor: '#d8b4fe',
    emissive: '#581c87',
  },
  black_steel: {
    label: '🔩 精煉黑鋼砂礦脈（鍛造武器材）',
    hardness: 3,
    specialDrop: 'black_steel',
    baseColor: '#1e293b',
    speckColor: '#cbd5e1',
  },
  sulfur_ember: {
    label: '🔥 硫磺火晶礦脈（烈焰武器材）',
    hardness: 3,
    specialDrop: 'sulfur_ember',
    baseColor: '#431407',
    speckColor: '#fb923c',
    emissive: '#7c2d12',
  },
  thunder_magnetite: {
    label: '⚡ 雷鳴磁鐵礦脈（雷鳴戰斧／強化鎬）',
    hardness: 3,
    specialDrop: 'thunder_magnetite',
    baseColor: '#0c4a6e',
    speckColor: '#38bdf8',
    emissive: '#0369a1',
  },
  keelung_jade: {
    label: '💠 基隆海藍玉礦脈（藥水／護符材）',
    hardness: 3,
    specialDrop: 'keelung_jade',
    baseColor: '#064e3b',
    speckColor: '#34d399',
    emissive: '#065f46',
  },
  torch: { label: '🔥 礦坑火把', hardness: 1, baseColor: '#f59e0b', speckColor: '#fef08a' },
};

function keyOf(x: number, y: number, z: number): string {
  return `${x},${y},${z}`;
}

function createVoxelTexture(type: BlockType): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d')!;
  const info = BLOCK_INFO[type];

  ctx.fillStyle = info.baseColor;
  ctx.fillRect(0, 0, 16, 16);

  let seed = type.split('').reduce((a, c) => a + c.charCodeAt(0) * 31, 17);
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  if (type === 'timber') {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        if (y === 0 || y === 7 || y === 15) {
          ctx.fillStyle = '#451a03';
          ctx.fillRect(x, y, 1, 1);
        } else if (rand() > 0.65) {
          ctx.fillStyle = rand() > 0.5 ? '#a16207' : '#713f12';
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  } else {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const r = rand();
        if (r > 0.72) {
          ctx.fillStyle = 'rgba(255,255,255,0.09)';
          ctx.fillRect(x, y, 1, 1);
        } else if (r < 0.25) {
          ctx.fillStyle = 'rgba(0,0,0,0.18)';
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }

    if (info.coalDrop || info.specialDrop) {
      const clusters = [
        [2, 3],
        [4, 3],
        [3, 5],
        [10, 3],
        [11, 5],
        [5, 10],
        [7, 11],
        [11, 11],
        [12, 10],
      ];
      clusters.forEach(([cx, cy], idx) => {
        ctx.fillStyle = info.specialDrop ? info.speckColor || '#fff' : '#0f172a';
        ctx.fillRect(cx, cy, 2, 2);
        if (idx % 2 === 0 && info.speckColor) {
          ctx.fillStyle = info.specialDrop ? '#ffffff' : info.speckColor;
          ctx.fillRect(cx, cy, 1, 1);
        }
      });
    }
  }

  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, 15, 15);

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const VoxelMine3DModal: React.FC<VoxelMine3DModalProps> = ({
  mine,
  initialHotbar = 'pickaxe',
  hp,
  maxHp,
  coalInventory,
  specialOres,
  foodInventory,
  potionsCount,
  equippedWeaponId,
  hasTurboPickaxe,
  hasJadeAmulet,
  onMineCoal,
  onMineSpecialOre,
  onPlayerDamaged,
  onMonsterKilled,
  onEatFood,
  onUsePotion,
  onOpenCrafting,
  onOpenFoodShop,
  onClose,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const spawnExtraMonsterRef = useRef<(() => void) | null>(null);

  const [hotbar, setHotbar] = useState<HotbarTool>(initialHotbar);
  const hotbarRef = useRef<HotbarTool>(initialHotbar);
  const [isPointerLocked, setIsPointerLocked] = useState(false);
  const [cursorScreenPos, setCursorScreenPos] = useState<{ x: number; y: number } | null>(null);
  const [targetLabel, setTargetLabel] = useState<string | null>(null);
  const [targetProgress, setTargetProgress] = useState(0);
  const [aliveMonsterCount, setAliveMonsterCount] = useState(3);
  const [lootToast, setLootToast] = useState<string | null>(null);
  const [hurtFlash, setHurtFlash] = useState<number | null>(null);
  const [swinging, setSwinging] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const equippedWeapon = WEAPON_MAP[equippedWeaponId];

  // Keep fresh callback refs for the Three.js loop
  const callbacksRef = useRef({
    onMineCoal,
    onMineSpecialOre,
    onPlayerDamaged,
    onMonsterKilled,
    equippedWeapon,
    hasTurboPickaxe,
  });
  callbacksRef.current = {
    onMineCoal,
    onMineSpecialOre,
    onPlayerDamaged,
    onMonsterKilled,
    equippedWeapon,
    hasTurboPickaxe,
  };

  useEffect(() => {
    hotbarRef.current = hotbar;
  }, [hotbar]);

  // Quick Heal action (Hotbar [5] key or button)
  const handleQuickHeal = () => {
    if (hp >= maxHp) {
      setLootToast('❤️ 生命值已滿！');
      return;
    }
    // Prefer best affordable food or potion
    const ownedFood = [...KEELUNG_FOODS].reverse().find((f) => (foodInventory[f.id] || 0) > 0);
    if (ownedFood) {
      sound.playClueUnlock();
      onEatFood(ownedFood.id);
      setLootToast(`😋 食用 ${ownedFood.icon} ${ownedFood.name}，回復 +${ownedFood.healHp} HP！`);
      return;
    }
    if (potionsCount > 0) {
      sound.playClueUnlock();
      onUsePotion();
      setLootToast('💚 飲用海藍玉生命藥水，回復 +70 HP！');
      return;
    }
    setLootToast('沒有補血食物了！點上方「🍜 商店」購買基隆美食吧！');
  };

  const quickHealRef = useRef(handleQuickHeal);
  quickHealRef.current = handleQuickHeal;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090d16');
    scene.fog = new THREE.FogExp2('#090d16', 0.068);

    const camera = new THREE.PerspectiveCamera(
      72,
      container.clientWidth / container.clientHeight,
      0.1,
      60
    );

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight('#8aa4c8', 0.48);
    scene.add(ambient);

    const headlamp = new THREE.PointLight('#ffe7ba', 2.5, 16, 1.35);
    scene.add(headlamp);

    const cubeGeo = new THREE.BoxGeometry(1, 1, 1);
    const torchGeo = new THREE.BoxGeometry(0.18, 0.62, 0.18);
    const particleGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);

    const materials = {} as Record<BlockType, THREE.MeshLambertMaterial>;
    (Object.keys(BLOCK_INFO) as BlockType[]).forEach((bt) => {
      const info = BLOCK_INFO[bt];
      materials[bt] =
        bt === 'torch'
          ? new THREE.MeshLambertMaterial({ color: '#f59e0b', emissive: '#f59e0b', emissiveIntensity: 0.9 })
          : new THREE.MeshLambertMaterial({
              map: createVoxelTexture(bt),
              emissive: info.emissive ? new THREE.Color(info.emissive) : new THREE.Color('#000000'),
              emissiveIntensity: info.emissive ? 0.55 : 0,
            });
    });

    const MIN_X = -7;
    const MAX_X = 7;
    const MIN_Y = 0;
    const MAX_Y = 6;
    const MIN_Z = -24;
    const MAX_Z = 3;

    const worldData = new Map<string, BlockType>();
    const meshes = new Map<string, THREE.Mesh>();
    const torchLights = new Map<string, THREE.PointLight>();
    const blockGroup = new THREE.Group();
    scene.add(blockGroup);

    const amuletBoost = hasJadeAmulet ? 0.06 : 0;

    const pickRockOrOre = (z: number): BlockType => {
      const r = Math.random();
      const depthBonus = Math.abs(z) / 24;
      if (r < 0.055 + depthBonus * 0.03 + amuletBoost * 0.4) return 'rift_crystal';
      if (r < 0.12 + amuletBoost * 0.5) return 'black_steel';
      if (r < 0.175 + amuletBoost * 0.6) return 'sulfur_ember';
      if (r < 0.23 + amuletBoost * 0.7) return 'thunder_magnetite';
      if (r < 0.285 + amuletBoost * 0.8) return 'keelung_jade';
      if (r < 0.33) return 'golden_coke';
      if (mine.coalSeam === '木山層') {
        if (r < 0.5) return 'mushan_coking';
        if (r < 0.58) return 'shidi_bright';
        if (r < 0.68) return 'raw_coal';
      } else {
        if (r < 0.44) return 'mushan_coking';
        if (r < 0.58) return 'shidi_bright';
        if (r < 0.68) return 'raw_coal';
      }
      return Math.random() > 0.45 ? 'stone' : 'shale';
    };

    for (let x = MIN_X; x <= MAX_X; x++) {
      for (let y = MIN_Y; y <= MAX_Y; y++) {
        for (let z = MIN_Z; z <= MAX_Z; z++) {
          const isOuter =
            x === MIN_X || x === MAX_X || y === MIN_Y || y === MAX_Y || z === MIN_Z || z === MAX_Z;
          if (isOuter) {
            worldData.set(keyOf(x, y, z), 'bedrock');
            continue;
          }
          // Wide main Keelung coal tunnel so monsters have room to walk around & fight!
          const inMainTunnel = x >= -2 && x <= 2 && y >= 1 && y <= 4 && z >= -18 && z <= 2;
          const inLeftChamber = x >= -5 && x <= -2 && y >= 1 && y <= 3 && z >= -10 && z <= -6;
          const inRightChamber = x >= 2 && x <= 5 && y >= 1 && y <= 3 && z >= -15 && z <= -11;
          if (inMainTunnel || inLeftChamber || inRightChamber) continue;
          worldData.set(keyOf(x, y, z), pickRockOrOre(z));
        }
      }
    }

    // Timber Pit Props
    for (let z = 0; z >= -16; z -= 4) {
      for (let y = 1; y <= 4; y++) {
        worldData.set(keyOf(-2, y, z), 'timber');
        worldData.set(keyOf(2, y, z), 'timber');
      }
      for (let x = -1; x <= 1; x++) {
        worldData.set(keyOf(x, 4, z), 'timber');
      }
    }

    // Floor Rails
    const railMat = new THREE.MeshLambertMaterial({ color: '#94a3b8' });
    for (let z = 1; z >= -16; z--) {
      const leftRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 1), railMat);
      leftRail.position.set(-0.35, 0.53, z);
      scene.add(leftRail);
      const rightRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 1), railMat);
      rightRail.position.set(0.35, 0.53, z);
      scene.add(rightRail);
    }

    const isSolid = (x: number, y: number, z: number): boolean => {
      const t = worldData.get(keyOf(x, y, z));
      return Boolean(t && t !== 'torch');
    };

    const isExposed = (x: number, y: number, z: number): boolean => {
      const dirs = [
        [1, 0, 0],
        [-1, 0, 0],
        [0, 1, 0],
        [0, -1, 0],
        [0, 0, 1],
        [0, 0, -1],
      ];
      return dirs.some(([dx, dy, dz]) => !isSolid(x + dx, y + dy, z + dz));
    };

    const addBlockMesh = (x: number, y: number, z: number, type: BlockType) => {
      const k = keyOf(x, y, z);
      if (meshes.has(k)) return;
      const geo = type === 'torch' ? torchGeo : cubeGeo;
      const mesh = new THREE.Mesh(geo, materials[type]);
      mesh.position.set(x, y, z);
      mesh.userData = { x, y, z, type };
      blockGroup.add(mesh);
      meshes.set(k, mesh);

      if (type === 'torch') {
        const light = new THREE.PointLight('#ffaa33', 2.2, 11, 1.4);
        light.position.set(x, y + 0.3, z);
        scene.add(light);
        torchLights.set(k, light);
      }
    };

    const removeBlockMesh = (x: number, y: number, z: number) => {
      const k = keyOf(x, y, z);
      const mesh = meshes.get(k);
      if (mesh) {
        blockGroup.remove(mesh);
        meshes.delete(k);
      }
      const light = torchLights.get(k);
      if (light) {
        scene.remove(light);
        torchLights.delete(k);
      }
    };

    [-2, -9, -15].forEach((tz) => {
      worldData.set(keyOf(-1, 3, tz), 'torch');
    });

    worldData.forEach((type, k) => {
      const [x, y, z] = k.split(',').map(Number);
      if (type === 'torch' || isExposed(x, y, z)) {
        addBlockMesh(x, y, z, type);
      }
    });

    // ==================== 3D ARTICULATED WANDERING MONSTERS ====================
    const monsterGroup = new THREE.Group();
    scene.add(monsterGroup);
    const activeMonsters: Active3DMonster[] = [];
    let monsterSeq = 1;

    const spawnMonsterAt = (pos: THREE.Vector3, allowBoss: boolean) => {
      const def = getMonsterForDistrict(mine.district, allowBoss);
      const entity = createVoxelMonsterEntity(`m_${monsterSeq++}`, def, pos);
      monsterGroup.add(entity.group);
      activeMonsters.push(entity);
      setAliveMonsterCount(activeMonsters.length);
    };

    spawnMonsterAt(new THREE.Vector3(-0.9, 1.0, -7.2), false);
    spawnMonsterAt(new THREE.Vector3(0.9, 1.0, -12.0), false);
    spawnMonsterAt(new THREE.Vector3(0.0, 1.0, -16.5), true);

    spawnExtraMonsterRef.current = () => {
      const spawnZ = -6 - Math.random() * 10;
      const spawnX = (Math.random() - 0.5) * 2.2;
      spawnMonsterAt(new THREE.Vector3(spawnX, 1.0, spawnZ), true);
      setLootToast('⚠️ 坑道深處傳來腳步聲，新的 3D 怪物出現了！');
    };

    // Selection wireframe + particles
    const highlightEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.03, 1.03, 1.03));
    const highlightBox = new THREE.LineSegments(
      highlightEdges,
      new THREE.LineBasicMaterial({ color: '#fde047' })
    );
    highlightBox.visible = false;
    scene.add(highlightBox);

    const particles: Array<{ mesh: THREE.Mesh; vel: THREE.Vector3; life: number }> = [];
    const spawnBurstParticles = (x: number, y: number, z: number, hexColor: string, count = 10) => {
      const mat = new THREE.MeshLambertMaterial({ color: hexColor });
      for (let i = 0; i < count; i++) {
        const p = new THREE.Mesh(particleGeo, mat);
        p.position.set(
          x + (Math.random() - 0.5) * 0.6,
          y + (Math.random() - 0.5) * 0.6,
          z + (Math.random() - 0.5) * 0.6
        );
        scene.add(p);
        particles.push({
          mesh: p,
          vel: new THREE.Vector3(
            (Math.random() - 0.5) * 4.2,
            Math.random() * 3.8 + 1.4,
            (Math.random() - 0.5) * 4.2
          ),
          life: 0.72,
        });
      }
    };

    // Player physics
    const playerPos = new THREE.Vector3(0, 2.3, 1.5);
    const playerVel = new THREE.Vector3(0, 0, 0);
    let yaw = 0;
    let pitch = -0.05;
    let onGround = false;
    let cameraShake = 0;

    const keys = new Set<string>();
    const raycaster = new THREE.Raycaster();
    raycaster.far = 7.5;

    // Track actual mouse cursor position in NDC (-1..1) so wherever your cursor points, it aims right there!
    const mouseNDC = new THREE.Vector2(0, 0);
    let hasCursorMoved = false;

    let miningKey: string | null = null;
    let miningHits = 0;

    let isDraggingLook = false;
    let pointerDownPos = { x: 0, y: 0 };
    let didDrag = false;
    let entryGraceTimer = 2.5; // 2.5s safe grace period upon entering 3D mine

    const updateMouseNDC = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      mouseNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouseNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      hasCursorMoved = true;
      setCursorScreenPos({ x: clientX - rect.left, y: clientY - rect.top });
    };

    const triggerSwing = () => {
      setSwinging(true);
      window.setTimeout(() => setSwinging(false), 150);
    };

    const getAimTarget = () => {
      const aimCoords =
        document.pointerLockElement === renderer.domElement || !hasCursorMoved
          ? new THREE.Vector2(0, 0)
          : mouseNDC;
      raycaster.setFromCamera(aimCoords, camera);
      const mHits = raycaster.intersectObjects(monsterGroup.children, true);
      if (mHits.length > 0) {
        const instId = mHits[0].object.userData?.monsterInstanceId as string | undefined;
        if (instId) {
          const mon = activeMonsters.find((m) => m.id === instId);
          if (mon) return { kind: 'monster' as const, hit: mHits[0], monster: mon };
        }
      }
      const bHits = raycaster.intersectObjects(blockGroup.children, false);
      if (bHits.length > 0) {
        return { kind: 'block' as const, hit: bHits[0] };
      }
      return null;
    };

    const hitMonster3D = (mon: Active3DMonster) => {
      triggerSwing();
      const weapon = callbacksRef.current.equippedWeapon;
      const holdingWeapon = hotbarRef.current === 'weapon';
      const baseAtk = holdingWeapon ? weapon.attack : Math.max(10, Math.round(weapon.attack * 0.65));
      const critChance = holdingWeapon ? weapon.critChance : 0.1;
      const isCrit = Math.random() < critChance;

      sound.playSwordSlash(isCrit);

      const raw = Math.round(baseAtk * (isCrit ? 1.45 : 1.0) * (0.92 + Math.random() * 0.16));
      const mitigated = isCrit ? Math.floor(mon.def.defense * 0.4) : mon.def.defense;
      const dmg = Math.max(4, raw - mitigated);

      mon.hp = Math.max(0, mon.hp - dmg);
      mon.hurtFlashTimer = 0.22;

      // Update floating 3D HP bar
      const ratio = Math.max(0.001, mon.hp / mon.maxHp);
      mon.hpBarFill.scale.x = ratio;
      mon.hpBarFill.position.x = -0.55 * (1 - ratio);

      // Minecraft Knockback away from player!
      const knockDir = new THREE.Vector3().subVectors(mon.pos, playerPos);
      knockDir.y = 0;
      if (knockDir.lengthSq() > 0.001) {
        knockDir.normalize();
        mon.vel.x = knockDir.x * 5.8;
        mon.vel.z = knockDir.z * 5.8;
      }

      spawnBurstParticles(mon.pos.x, mon.pos.y + 0.8, mon.pos.z, mon.def.color, 8);

      if (mon.hp <= 0) {
        // Monster Defeated!
        monsterGroup.remove(mon.group);
        const idx = activeMonsters.indexOf(mon);
        if (idx >= 0) activeMonsters.splice(idx, 1);
        setAliveMonsterCount(activeMonsters.length);

        spawnBurstParticles(mon.pos.x, mon.pos.y + 0.9, mon.pos.z, '#fde047', 18);
        sound.playMissionComplete();

        const dropCount = mon.def.level >= 5 ? 2 : Math.random() > 0.45 ? 2 : 1;
        const dropped: SpecialOreId[] = [];
        for (let i = 0; i < dropCount; i++) {
          dropped.push(mon.def.drops[Math.floor(Math.random() * mon.def.drops.length)]);
        }
        const earnedMoney = mon.def.dropsMoney ? mon.def.rewardMoney : 0;
        callbacksRef.current.onMonsterKilled(earnedMoney, dropped);

        const oreText = dropped.map((id) => `${SPECIAL_ORE_MAP[id].icon}${SPECIAL_ORE_MAP[id].name}`).join('、');
        const moneyText = earnedMoney > 0 ? `💰 +NT$ ${earnedMoney}` : '🚫 無掉落金錢';
        setLootToast(`🏆 擊敗 Lv.${mon.def.level} ${mon.def.name}！獲得 ${oreText}（${moneyText}）`);

        // Respawn a fresh monster deeper in the tunnel after 14s so mine stays exciting
        window.setTimeout(() => {
          if (activeMonsters.length < 3) {
            spawnMonsterAt(new THREE.Vector3((Math.random() - 0.5) * 2.2, 1.0, -12 - Math.random() * 5), true);
          }
        }, 14000);
      } else {
        const defNote = mitigated > 0 ? `（防禦抵擋 ${mitigated}）` : '';
        setLootToast(
          `${holdingWeapon ? weapon.icon : '⛏️'} 命中 Lv.${mon.def.level} ${mon.def.name} -${dmg} HP${
            isCrit ? ' 💥暴擊！' : ''
          }${defNote}`
        );
      }
    };

    const handleInteract = (isSecondaryAction: boolean) => {
      const target = getAimTarget();
      if (!target) {
        triggerSwing();
        return;
      }

      if (target.kind === 'monster') {
        if (target.hit.distance <= 6.2) {
          hitMonster3D(target.monster);
        } else {
          setLootToast('怪物太遠了！按 W 走近一點直接點擊怪物攻擊！');
        }
        return;
      }

      // Clicking a block while holding weapon automatically mines it too (so player is never blocked from mining!)
      const activeTool = hotbarRef.current;

      const hit = target.hit;
      const { x, y, z, type } = hit.object.userData as {
        x: number;
        y: number;
        z: number;
        type: BlockType;
      };

      const wantsPlace = isSecondaryAction || activeTool === 'torch' || activeTool === 'timber';
      if (wantsPlace) {
        const normal = hit.face?.normal;
        if (!normal) return;
        const nx = x + Math.round(normal.x);
        const ny = y + Math.round(normal.y);
        const nz = z + Math.round(normal.z);
        const nk = keyOf(nx, ny, nz);
        const distToPlayer = new THREE.Vector3(nx, ny, nz).distanceTo(playerPos);
        if (worldData.has(nk) || distToPlayer < 0.85) return;

        const placeType: BlockType = activeTool === 'timber' ? 'timber' : 'torch';
        worldData.set(nk, placeType);
        addBlockMesh(nx, ny, nz, placeType);
        sound.playPlaceBlock(placeType);
        triggerSwing();
        return;
      }

      if (type === 'bedrock') {
        sound.playClick();
        setLootToast('深層基岩太硬了，往其他方向開鑿煤脈與特殊礦吧！');
        return;
      }

      triggerSwing();
      sound.playToolSound('geology_hammer');
      const k = keyOf(x, y, z);
      const power = callbacksRef.current.hasTurboPickaxe ? 2 : 1;
      if (miningKey !== k) {
        miningKey = k;
        miningHits = power;
      } else {
        miningHits += power;
      }

      const hardness = BLOCK_INFO[type].hardness;
      setTargetProgress(Math.min(100, Math.round((miningHits / hardness) * 100)));

      if (miningHits >= hardness) {
        sound.playBlockBreak();
        worldData.delete(k);
        removeBlockMesh(x, y, z);
        spawnBurstParticles(x, y, z, BLOCK_INFO[type].speckColor || BLOCK_INFO[type].baseColor, 10);
        miningKey = null;
        miningHits = 0;
        setTargetProgress(0);

        const dirs = [
          [1, 0, 0],
          [-1, 0, 0],
          [0, 1, 0],
          [0, -1, 0],
          [0, 0, 1],
          [0, 0, -1],
        ];
        dirs.forEach(([dx, dy, dz]) => {
          const nk = keyOf(x + dx, y + dy, z + dz);
          const nt = worldData.get(nk);
          if (nt && !meshes.has(nk)) addBlockMesh(x + dx, y + dy, z + dz, nt);
        });

        const coalDrop = BLOCK_INFO[type].coalDrop;
        const specialDrop = BLOCK_INFO[type].specialDrop;
        if (specialDrop) {
          const ore = SPECIAL_ORE_MAP[specialDrop];
          sound.playMissionComplete();
          callbacksRef.current.onMineSpecialOre(specialDrop);
          setLootToast(`✨ 挖到稀有特殊礦：${ore.icon} ${ore.name}！`);
        } else if (coalDrop) {
          const grade = COAL_GRADE_MAP[coalDrop];
          sound.playClueUnlock();
          callbacksRef.current.onMineCoal(coalDrop);
          setLootToast(`⛏️ 挖到 ${grade.icon} ${grade.name}（收購價 NT$ ${grade.price}）！`);
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      keys.add(e.code);
      if (e.code === 'Digit1') setHotbar('pickaxe');
      if (e.code === 'Digit2') setHotbar('weapon');
      if (e.code === 'Digit3') setHotbar('torch');
      if (e.code === 'Digit4') setHotbar('timber');
      if (e.code === 'Digit5') quickHealRef.current();
      if (e.code === 'KeyE') handleInteract(false);
    };
    const onKeyUp = (e: KeyboardEvent) => keys.delete(e.code);
    const onPointerLockChange = () => setIsPointerLocked(document.pointerLockElement === renderer.domElement);

    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement === renderer.domElement) {
        yaw -= e.movementX * 0.0024;
        pitch = Math.max(-1.35, Math.min(1.35, pitch - e.movementY * 0.0024));
      } else {
        updateMouseNDC(e.clientX, e.clientY);
        if (isDraggingLook) {
          const dx = e.clientX - pointerDownPos.x;
          const dy = e.clientY - pointerDownPos.y;
          if (Math.hypot(dx, dy) > 10) {
            didDrag = true;
            yaw -= e.movementX * 0.0045;
            pitch = Math.max(-1.35, Math.min(1.35, pitch - e.movementY * 0.0045));
          }
        }
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      if (e.target !== renderer.domElement) return;
      if (document.pointerLockElement === renderer.domElement) {
        handleInteract(e.button === 2);
      } else {
        updateMouseNDC(e.clientX, e.clientY);
        isDraggingLook = true;
        didDrag = false;
        pointerDownPos = { x: e.clientX, y: e.clientY };
      }
    };

    const onMouseUp = (e: MouseEvent) => {
      if (document.pointerLockElement !== renderer.domElement && isDraggingLook) {
        isDraggingLook = false;
        if (!didDrag) {
          updateMouseNDC(e.clientX, e.clientY);
          handleInteract(e.button === 2);
        }
      }
    };

    const onContextMenu = (e: MouseEvent) => e.preventDefault();
    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    document.addEventListener('pointerlockchange', onPointerLockChange);
    window.addEventListener('mousemove', onMouseMove);
    renderer.domElement.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    renderer.domElement.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('resize', onResize);

    const collidesAt = (px: number, py: number, pz: number, radius = 0.28): boolean => {
      const checkYs = [py - 1.45, py - 0.5, py + 0.12];
      for (const cy of checkYs) {
        for (const dx of [-radius, radius]) {
          for (const dz of [-radius, radius]) {
            if (isSolid(Math.round(px + dx), Math.round(cy), Math.round(pz + dz))) return true;
          }
        }
      }
      return false;
    };

    const monsterCanStandAt = (mx: number, mz: number, isFlying: boolean): boolean => {
      const checkY = isFlying ? 2 : 1;
      for (const dx of [-0.38, 0.38]) {
        for (const dz of [-0.38, 0.38]) {
          if (isSolid(Math.round(mx + dx), checkY, Math.round(mz + dz))) return false;
        }
      }
      return true;
    };

    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (keys.has('ArrowLeft')) yaw += 1.9 * dt;
      if (keys.has('ArrowRight')) yaw -= 1.9 * dt;

      const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
      const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
      const move = new THREE.Vector3();

      if (keys.has('KeyW') || keys.has('ArrowUp')) move.add(forward);
      if (keys.has('KeyS') || keys.has('ArrowDown')) move.sub(forward);
      if (keys.has('KeyD')) move.add(right);
      if (keys.has('KeyA')) move.sub(right);

      if (move.lengthSq() > 0) {
        move.normalize().multiplyScalar(4.4 * dt);
        if (!collidesAt(playerPos.x + move.x, playerPos.y, playerPos.z)) playerPos.x += move.x;
        if (!collidesAt(playerPos.x, playerPos.y, playerPos.z + move.z)) playerPos.z += move.z;
      }

      if (keys.has('Space') && onGround) {
        playerVel.y = 6.2;
        onGround = false;
      }
      playerVel.y -= 17.5 * dt;
      const nextY = playerPos.y + playerVel.y * dt;
      if (!collidesAt(playerPos.x, nextY, playerPos.z)) {
        playerPos.y = nextY;
        onGround = false;
      } else {
        if (playerVel.y < 0) onGround = true;
        playerVel.y = 0;
      }

      // Apply camera + subtle hurt shake
      camera.position.copy(playerPos);
      if (cameraShake > 0) {
        cameraShake = Math.max(0, cameraShake - dt * 3.5);
        camera.position.x += (Math.random() - 0.5) * cameraShake * 0.16;
        camera.position.y += (Math.random() - 0.5) * cameraShake * 0.16;
      }
      camera.rotation.order = 'YXZ';
      camera.rotation.y = yaw;
      camera.rotation.x = pitch;
      headlamp.position.copy(playerPos);

      if (entryGraceTimer > 0) entryGraceTimer = Math.max(0, entryGraceTimer - dt);

      // ==================== UPDATE 3D WANDERING & CHASING MONSTER AI ====================
      const tSec = now * 0.001;
      for (const mon of activeMonsters) {
        const toPlayer = new THREE.Vector3(playerPos.x - mon.pos.x, 0, playerPos.z - mon.pos.z);
        const dist = toPlayer.length();
        const isAggro = entryGraceTimer <= 0 && dist < 6.8;

        // Movement vector: chase player if close, else wander naturally through the tunnel!
        let desiredDir = mon.wanderDir;
        const moveSpeed = isAggro ? (mon.isFlying ? 2.2 : 1.75) : 0.95;

        if (isAggro && dist > 1.45) {
          desiredDir = toPlayer.clone().normalize();
        } else if (!isAggro) {
          mon.wanderTimer -= dt;
          if (mon.wanderTimer <= 0) {
            mon.wanderTimer = 1.8 + Math.random() * 2.5;
            const ang = Math.random() * Math.PI * 2;
            mon.wanderDir.set(Math.sin(ang), 0, Math.cos(ang));
          }
          desiredDir = mon.wanderDir;
        } else {
          desiredDir = new THREE.Vector3(0, 0, 0);
        }

        // Apply knockback decay + desired walk step with wall collision
        const stepX = (desiredDir.x * moveSpeed + mon.vel.x) * dt;
        const stepZ = (desiredDir.z * moveSpeed + mon.vel.z) * dt;
        mon.vel.multiplyScalar(Math.pow(0.06, dt));

        let blocked = false;
        if (monsterCanStandAt(mon.pos.x + stepX, mon.pos.z, mon.isFlying)) {
          mon.pos.x += stepX;
        } else {
          blocked = true;
        }
        if (monsterCanStandAt(mon.pos.x, mon.pos.z + stepZ, mon.isFlying)) {
          mon.pos.z += stepZ;
        } else {
          blocked = true;
        }
        if (blocked && !isAggro) {
          // Turn around cleanly when hitting a tunnel wall
          const newAng = Math.atan2(-mon.wanderDir.x, -mon.wanderDir.z) + (Math.random() - 0.5) * 1.4;
          mon.wanderDir.set(Math.sin(newAng), 0, Math.cos(newAng));
          mon.wanderTimer = 1.5;
        }

        // Smooth facing yaw
        const lookVec = isAggro ? toPlayer : desiredDir;
        if (lookVec.lengthSq() > 0.01) {
          mon.facingYaw = Math.atan2(lookVec.x, lookVec.z);
        }

        // Bobbing / walking limb animation!
        mon.walkPhase += dt * (isAggro ? 8.5 : 4.8);
        const yHover = mon.isFlying
          ? mon.baseHeight + Math.sin(tSec * 3.2 + mon.walkPhase * 0.2) * 0.24
          : mon.baseHeight + Math.abs(Math.sin(mon.walkPhase)) * 0.06;

        mon.group.position.set(mon.pos.x, yHover, mon.pos.z);
        mon.group.rotation.y = mon.facingYaw;

        // Animate articulated limbs (wings flap, golem arms/legs swing, crab claws snap!)
        mon.limbs.forEach((limb, idx) => {
          const swing = Math.sin(mon.walkPhase + idx * Math.PI) * 0.55;
          if (mon.def.id === 'mon_tunnel_bats') {
            limb.rotation.z = (idx === 0 ? 1 : -1) * (Math.sin(tSec * 14) * 0.65);
          } else if (mon.def.id === 'mon_coastal_crab') {
            limb.rotation.y = swing * 0.35;
          } else {
            limb.rotation.x = swing;
          }
        });

        // Animate orbiting fire rods / lightning sparks / Rift Crystals!
        mon.orbiters.forEach((orb, idx) => {
          const a = tSec * 2.8 + (idx * Math.PI * 2) / mon.orbiters.length;
          const r = mon.def.id === 'mon_rift_boss' ? 1.1 : 0.72;
          orb.position.set(Math.cos(a) * r, 0.25 + Math.sin(tSec * 4 + idx) * 0.16, Math.sin(a) * r);
          orb.rotation.y = -a;
        });

        // Overhead 3D HP bar always faces player camera
        mon.hpBarGroup.lookAt(camera.position);

        // Red hurt flash effect on monster meshes!
        if (mon.hurtFlashTimer > 0) {
          mon.hurtFlashTimer -= dt;
          const flashOn = mon.hurtFlashTimer > 0;
          mon.bodyMeshes.forEach((bm) => {
            const mat = bm.material as THREE.MeshLambertMaterial;
            if (flashOn) {
              mat.emissive.set('#ff1e1e');
              mat.emissiveIntensity = 0.85;
            } else {
              mat.emissive.set(mon.def.color);
              mat.emissiveIntensity = 0.25;
            }
          });
        }

        // Monster melee attack on player when close!
        if (mon.attackCooldown > 0) mon.attackCooldown -= dt;
        if (entryGraceTimer <= 0 && dist < 1.9 && mon.attackCooldown <= 0) {
          mon.attackCooldown = 1.95;
          const variance =
            Math.floor(Math.random() * (mon.def.attackVariance * 2 + 1)) - mon.def.attackVariance;
          const dmg = Math.max(4, mon.def.attack + variance);
          cameraShake = 1.0;
          sound.playBlockBreak();
          setHurtFlash(dmg);
          window.setTimeout(() => setHurtFlash(null), 420);
          callbacksRef.current.onPlayerDamaged(dmg);
          setLootToast(`💢 被 Lv.${mon.def.level} ${mon.def.name} 攻擊！失去 ${dmg} HP（按 [5] 快速吃美食補血！）`);
        }
      }

      // Cursor / Crosshair target readout
      const target = getAimTarget();
      if (target?.kind === 'monster') {
        const m = target.monster;
        highlightBox.visible = false;
        setTargetLabel(
          `${m.def.emoji} Lv.${m.def.level} ${m.def.name}｜HP ${m.hp}/${m.maxHp}｜防禦 ${m.def.defense}（左鍵揮擊！）`
        );
      } else if (target?.kind === 'block') {
        const { x, y, z, type } = target.hit.object.userData as {
          x: number;
          y: number;
          z: number;
          type: BlockType;
        };
        highlightBox.position.set(x, y, z);
        highlightBox.visible = true;
        setTargetLabel(BLOCK_INFO[type].label);
      } else {
        highlightBox.visible = false;
        setTargetLabel(null);
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        p.vel.y -= 14 * dt;
        p.mesh.position.addScaledVector(p.vel, dt);
        p.mesh.rotation.x += 6 * dt;
        p.mesh.rotation.y += 5 * dt;
        if (p.life <= 0) {
          scene.remove(p.mesh);
          particles.splice(i, 1);
        }
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      if (document.pointerLockElement === renderer.domElement) document.exitPointerLock();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      window.removeEventListener('mousemove', onMouseMove);
      renderer.domElement.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      renderer.domElement.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, [mine.id, mine.coalSeam, mine.district, hasJadeAmulet]);

  const requestLock = () => {
    const canvas = mountRef.current?.querySelector('canvas');
    if (canvas && canvas.requestPointerLock) canvas.requestPointerLock();
  };

  const totalBagCount = getTotalCoalCount(coalInventory);
  const totalBagValue = getTotalCoalValue(coalInventory);
  const totalFoods =
    Object.values(foodInventory).reduce((sum, n) => sum + (n || 0), 0) + potionsCount;

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 2100, background: '#05080f', overflow: 'hidden' }}>
      <div ref={mountRef} style={{ width: '100%', height: '100%', cursor: 'crosshair' }} />

      {/* Red Minecraft Hurt Screen Flash when a 3D monster hits you! */}
      {hurtFlash !== null && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 24,
            pointerEvents: 'none',
            background: 'radial-gradient(circle, rgba(239, 68, 68, 0.12) 35%, rgba(220, 38, 38, 0.55) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              marginTop: -120,
              fontSize: 34,
              fontWeight: 900,
              color: '#fecaca',
              textShadow: '0 4px 16px #7f1d1d',
              fontFamily: 'var(--font-mono)',
            }}
          >
            -{hurtFlash} HP!
          </div>
        </div>
      )}

      {/* Aim Target Readout: follows Mouse Cursor normally, or Center Crosshair when Pointer-Locked! */}
      {isPointerLocked ? (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
            zIndex: 20,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div style={{ width: 22, height: 22, position: 'relative' }}>
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: 0,
                right: 0,
                height: 2,
                background: targetLabel ? '#fde047' : 'rgba(255,255,255,0.85)',
                transform: 'translateY(-50%)',
                boxShadow: '0 0 4px #000',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: 0,
                bottom: 0,
                width: 2,
                background: targetLabel ? '#fde047' : 'rgba(255,255,255,0.85)',
                transform: 'translateX(-50%)',
                boxShadow: '0 0 4px #000',
              }}
            />
          </div>
          {targetLabel && (
            <div
              style={{
                background: 'rgba(10, 15, 25, 0.9)',
                border: '1px solid rgba(253, 224, 71, 0.6)',
                borderRadius: 8,
                padding: '4px 11px',
                fontSize: 12,
                fontWeight: 800,
                color: '#fef08a',
                whiteSpace: 'nowrap',
              }}
            >
              {targetLabel}
              {targetProgress > 0 && (
                <div style={{ marginTop: 4, height: 4, borderRadius: 99, background: 'rgba(255,255,255,0.2)', overflow: 'hidden' }}>
                  <div style={{ width: `${targetProgress}%`, height: '100%', background: '#f59e0b' }} />
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        targetLabel &&
        cursorScreenPos && (
          <div
            style={{
              position: 'absolute',
              left: Math.min(window.innerWidth - 260, cursorScreenPos.x + 18),
              top: Math.max(70, cursorScreenPos.y - 16),
              pointerEvents: 'none',
              zIndex: 25,
              background: 'rgba(10, 15, 25, 0.92)',
              border: '1.5px solid #fde047',
              borderRadius: 8,
              padding: '4px 10px',
              fontSize: 12,
              fontWeight: 800,
              color: '#fef08a',
              whiteSpace: 'nowrap',
              boxShadow: '0 4px 14px rgba(0,0,0,0.55)',
            }}
          >
            {targetLabel}
            {targetProgress > 0 && (
              <div style={{ marginTop: 4, height: 4, borderRadius: 99, background: 'rgba(255,255,255,0.2)', overflow: 'hidden' }}>
                <div style={{ width: `${targetProgress}%`, height: '100%', background: '#f59e0b' }} />
              </div>
            )}
          </div>
        )
      )}

      {/* ALWAYS-VISIBLE STORED FOOD & POTION QUICK-HEAL BAR (1-click eat anytime in 3D mine!) */}
      <div
        style={{
          position: 'absolute',
          bottom: 82,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 30,
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          background: 'rgba(10, 20, 32, 0.88)',
          border: '1px solid rgba(74, 222, 128, 0.45)',
          borderRadius: 999,
          padding: '5px 12px',
          backdropFilter: 'blur(6px)',
          maxWidth: 'calc(100vw - 24px)',
          overflowX: 'auto',
        }}
      >
        <span style={{ fontSize: 11, fontWeight: 800, color: '#86efac', whiteSpace: 'nowrap' }}>
          🎒 隨身補血食物：
        </span>
        {KEELUNG_FOODS.map((food) => {
          const cnt = foodInventory[food.id] || 0;
          if (cnt <= 0) return null;
          return (
            <button
              key={food.id}
              onClick={() => {
                if (hp >= maxHp) {
                  setLootToast('❤️ 生命值已滿！');
                  return;
                }
                sound.playClueUnlock();
                onEatFood(food.id);
                setLootToast(`😋 吃下 ${food.icon} ${food.name}，回復 +${food.healHp} HP！`);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '4px 10px',
                borderRadius: 999,
                background: hp < maxHp ? '#16a34a' : 'rgba(51, 65, 85, 0.8)',
                color: '#fff',
                fontSize: 11,
                fontWeight: 800,
                whiteSpace: 'nowrap',
              }}
            >
              <span>{food.icon}</span>
              <span>{food.name.slice(0, 5)} +{food.healHp} (x{cnt})</span>
            </button>
          );
        })}
        {potionsCount > 0 && (
          <button
            onClick={() => {
              if (hp >= maxHp) {
                setLootToast('❤️ 生命值已滿！');
                return;
              }
              sound.playClueUnlock();
              onUsePotion();
              setLootToast('💚 飲用海藍藥水，回復 +70 HP！');
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '4px 10px',
              borderRadius: 999,
              background: hp < maxHp ? '#059669' : 'rgba(51, 65, 85, 0.8)',
              color: '#fff',
              fontSize: 11,
              fontWeight: 800,
              whiteSpace: 'nowrap',
            }}
          >
            💚 藥水 +70 (x{potionsCount})
          </button>
        )}
        {totalFoods === 0 && (
          <span style={{ fontSize: 11, color: '#94a3b8', whiteSpace: 'nowrap' }}>尚無存糧</span>
        )}
        <button
          onClick={() => {
            sound.playClick();
            onOpenFoodShop();
          }}
          style={{
            padding: '4px 10px',
            borderRadius: 999,
            background: '#d97706',
            color: '#fff',
            fontSize: 11,
            fontWeight: 800,
            whiteSpace: 'nowrap',
          }}
        >
          🛒 買補血食物
        </button>
      </div>

      {/* TOP-LEFT HUD: Exit + HP Bar + Loot & Monster Count */}
      <div
        style={{
          position: 'absolute',
          top: 14,
          left: 14,
          zIndex: 30,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          flexWrap: 'wrap',
        }}
      >
        <button
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '10px 14px',
            borderRadius: 12,
            background: 'rgba(15, 23, 42, 0.9)',
            border: '1px solid rgba(255,255,255,0.25)',
            color: '#fff',
            fontSize: 13,
            fontWeight: 800,
            whiteSpace: 'nowrap',
          }}
        >
          <ArrowLeft size={16} /> 離開 3D 礦坑
        </button>

        <div
          style={{
            background: 'rgba(15, 23, 42, 0.9)',
            border: '1px solid rgba(245, 158, 11, 0.45)',
            borderRadius: 12,
            padding: '8px 14px',
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 900, color: '#fbbf24', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span>⛏️ 3D 礦坑：{mine.name}</span>
            <span style={{ fontSize: 11, color: '#fca5a5', fontWeight: 800 }}>
              👾 坑內巡邏怪：{aliveMonsterCount} 隻
            </span>
          </div>
          <div style={{ fontSize: 11, color: '#cbd5e1', marginTop: 4, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              onClick={() => {
                sound.playClick();
                onOpenFoodShop();
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '2px 9px',
                borderRadius: 999,
                background: hp < maxHp * 0.35 ? 'rgba(220, 38, 38, 0.35)' : 'rgba(239, 68, 68, 0.18)',
                border: `1px solid ${hp < maxHp * 0.35 ? '#ef4444' : '#f87171'}`,
                color: '#fecaca',
                fontWeight: 800,
                fontFamily: 'var(--font-mono)',
              }}
            >
              <Heart size={11} color="#ef4444" fill="#ef4444" />
              <span>HP {hp}/{maxHp}</span>
              <div style={{ width: 44, height: 5, borderRadius: 99, background: 'rgba(255,255,255,0.2)', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${Math.max(0, Math.min(100, (hp / maxHp) * 100))}%`,
                    height: '100%',
                    background: hp < maxHp * 0.35 ? '#ef4444' : '#22c55e',
                  }}
                />
              </div>
              <span>🍜</span>
            </button>
            <span>
              <Coins size={11} style={{ display: 'inline', verticalAlign: '-1px' }} /> 煤 {totalBagCount} (${totalBagValue})
            </span>
            <span style={{ color: '#d8b4fe', fontWeight: 800 }}>🌀{specialOres.rift_crystal || 0}</span>
            <span style={{ color: '#fb923c' }}>🔥{specialOres.sulfur_ember || 0}</span>
            <span style={{ color: '#38bdf8' }}>⚡{specialOres.thunder_magnetite || 0}</span>
            <span style={{ color: '#34d399' }}>💠{specialOres.keelung_jade || 0}</span>
            <span style={{ color: '#cbd5e1' }}>🔩{specialOres.black_steel || 0}</span>
          </div>
        </div>
      </div>

      {/* TOP-RIGHT HUD */}
      <div
        style={{
          position: 'absolute',
          top: 14,
          right: 14,
          zIndex: 30,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          flexWrap: 'wrap',
          justifyContent: 'flex-end',
        }}
      >
        <button
          onClick={() => {
            sound.playClick();
            spawnExtraMonsterRef.current?.();
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            padding: '8px 12px',
            borderRadius: 999,
            background: 'rgba(185, 28, 28, 0.9)',
            border: '1px solid #fca5a5',
            color: '#fff',
            fontSize: 12,
            fontWeight: 800,
          }}
        >
          <RefreshCw size={13} /> 刷新怪物
        </button>

        <button
          onClick={() => {
            sound.playClick();
            onOpenCrafting();
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            padding: '8px 12px',
            borderRadius: 999,
            background: 'linear-gradient(135deg, #9333ea, #6b21a8)',
            border: '1px solid #d8b4fe',
            color: '#fff',
            fontSize: 12,
            fontWeight: 800,
          }}
        >
          <Flame size={14} /> 合成工坊
        </button>

        {!isPointerLocked && (
          <button
            onClick={requestLock}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              padding: '8px 13px',
              borderRadius: 999,
              background: 'linear-gradient(135deg, #f59e0b, #ea580c)',
              color: '#fff',
              fontSize: 12,
              fontWeight: 900,
            }}
          >
            <MousePointer2 size={14} /> 鎖定準星
          </button>
        )}

        <button
          onClick={() => setShowHelp((v) => !v)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            padding: '8px 11px',
            borderRadius: 999,
            background: 'rgba(15, 23, 42, 0.88)',
            border: '1px solid rgba(148,163,184,0.35)',
            color: '#e2e8f0',
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          <HelpCircle size={14} /> 說明
        </button>
      </div>

      {showHelp && (
        <div
          style={{
            position: 'absolute',
            top: 68,
            right: 14,
            zIndex: 30,
            background: 'rgba(15, 23, 42, 0.94)',
            border: '1px solid rgba(148,163,184,0.32)',
            borderRadius: 12,
            padding: '10px 14px',
            fontSize: 12,
            color: '#e2e8f0',
            lineHeight: 1.65,
            maxWidth: 320,
          }}
        >
          <div style={{ fontWeight: 900, color: '#fbbf24', marginBottom: 4 }}>🎮 類 Minecraft 挖礦＆即時打怪操作</div>
          <div>• <strong>W A S D / 方向鍵</strong>：移動｜<strong>Space</strong>：跳躍</div>
          <div>• <strong>拖曳滑鼠 / 鎖定準星</strong>：自由轉動第一人稱視角</div>
          <div>• <strong>[1] 十字鎬</strong>：點擊岩壁開採煤炭與「🌀折光界石」等特殊礦</div>
          <div>• <strong>[2] 鍛造武器</strong>：準星對準走動的 3D 怪物按左鍵直接砍殺＋擊退！</div>
          <div>• <strong>[3][4]</strong>：放置火把照明／架設相思木支撐塊</div>
          <div>• <strong>[5] 快速補血</strong>：被怪打到失血時立即吃基隆美食補血！</div>
        </div>
      )}

      {lootToast && (
        <div
          style={{
            position: 'absolute',
            top: 88,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 35,
            background: 'rgba(15, 23, 42, 0.94)',
            border: '1.5px solid #c084fc',
            borderRadius: 999,
            padding: '8px 18px',
            fontSize: 13,
            fontWeight: 800,
            color: '#f3e8ff',
            boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
            whiteSpace: 'nowrap',
          }}
        >
          {lootToast}
        </div>
      )}

      {/* First-Person Held Weapon / Pickaxe Hand */}
      <div
        style={{
          position: 'absolute',
          bottom: 54,
          right: 54,
          zIndex: 25,
          pointerEvents: 'none',
          fontSize: 80,
          filter: 'drop-shadow(0 12px 18px rgba(0,0,0,0.75))',
          transform: swinging
            ? 'rotate(-48deg) translate(-22px, 16px) scale(1.08)'
            : 'rotate(-10deg)',
          transition: 'transform 0.09s ease-out',
        }}
      >
        {hotbar === 'pickaxe'
          ? hasTurboPickaxe
            ? '⚡'
            : '⛏️'
          : hotbar === 'weapon'
          ? equippedWeapon.icon
          : hotbar === 'torch'
          ? '🔥'
          : '🪵'}
      </div>

      {/* Bottom 5-Slot Minecraft Hotbar */}
      <div
        style={{
          position: 'absolute',
          bottom: 16,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 30,
          display: 'flex',
          gap: 7,
          background: 'rgba(15, 23, 42, 0.93)',
          border: '2px solid rgba(148,163,184,0.35)',
          borderRadius: 14,
          padding: 7,
          boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
          maxWidth: 'calc(100vw - 20px)',
          overflowX: 'auto',
        }}
      >
        {(
          [
            {
              id: 'pickaxe',
              key: '1',
              icon: hasTurboPickaxe ? '⚡' : '⛏️',
              label: hasTurboPickaxe ? '雷鳴鎬' : '十字鎬',
            },
            {
              id: 'weapon',
              key: '2',
              icon: equippedWeapon.icon,
              label: `${equippedWeapon.name.slice(0, 4)} ATK${equippedWeapon.attack}`,
            },
            { id: 'torch', key: '3', icon: '🔥', label: '礦燈火把' },
            { id: 'timber', key: '4', icon: '🪵', label: '相思木塊' },
          ] as { id: HotbarTool; key: string; icon: string; label: string }[]
        ).map((slot) => {
          const active = hotbar === slot.id;
          return (
            <button
              key={slot.id}
              onClick={() => {
                sound.playClick();
                setHotbar(slot.id);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 13px',
                borderRadius: 10,
                background: active
                  ? slot.id === 'weapon'
                    ? 'linear-gradient(135deg, #dc2626, #ea580c)'
                    : 'linear-gradient(135deg, #f59e0b, #d97706)'
                  : 'rgba(30, 41, 59, 0.85)',
                border: active ? '2px solid #ffffff' : '1px solid rgba(148,163,184,0.3)',
                color: '#fff',
                fontSize: 12,
                fontWeight: 800,
                whiteSpace: 'nowrap',
              }}
            >
              <span style={{ fontSize: 17 }}>{slot.icon}</span>
              <span>{slot.label}</span>
              <span style={{ fontSize: 10, opacity: 0.8, fontFamily: 'var(--font-mono)' }}>[{slot.key}]</span>
            </button>
          );
        })}

        <button
          onClick={handleQuickHeal}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 13px',
            borderRadius: 10,
            background: totalFoods > 0 ? 'rgba(22, 163, 74, 0.88)' : 'rgba(51, 65, 85, 0.7)',
            border: '1px solid rgba(134, 239, 172, 0.6)',
            color: '#fff',
            fontSize: 12,
            fontWeight: 800,
            whiteSpace: 'nowrap',
          }}
        >
          <span style={{ fontSize: 16 }}>🍜</span>
          <span>補血 ({totalFoods})</span>
          <span style={{ fontSize: 10, opacity: 0.8, fontFamily: 'var(--font-mono)' }}>[5]</span>
        </button>
      </div>
    </div>
  );
};

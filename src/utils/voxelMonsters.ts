import * as THREE from 'three';
import { ZoneMonsterDefinition } from '../types/game';

export interface Active3DMonster {
  id: string;
  def: ZoneMonsterDefinition;
  group: THREE.Group;
  hpBarFill: THREE.Mesh;
  hpBarGroup: THREE.Group;
  bodyMeshes: THREE.Mesh[];
  limbs: THREE.Object3D[];
  orbiters: THREE.Object3D[];
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  facingYaw: number;
  wanderDir: THREE.Vector3;
  wanderTimer: number;
  hp: number;
  maxHp: number;
  attackCooldown: number;
  hurtFlashTimer: number;
  isFlying: boolean;
  baseHeight: number;
  walkPhase: number;
}

function makeMat(color: string, emissive?: string, emissiveIntensity = 0.25): THREE.MeshLambertMaterial {
  return new THREE.MeshLambertMaterial({
    color,
    emissive: emissive ? new THREE.Color(emissive) : new THREE.Color('#000000'),
    emissiveIntensity: emissive ? emissiveIntensity : 0,
  });
}

/** Build a distinct multi-part articulated Minecraft-style 3D voxel monster model */
export function createVoxelMonsterEntity(
  id: string,
  def: ZoneMonsterDefinition,
  spawnPos: THREE.Vector3
): Active3DMonster {
  const group = new THREE.Group();
  const bodyMeshes: THREE.Mesh[] = [];
  const limbs: THREE.Object3D[] = [];
  const orbiters: THREE.Object3D[] = [];

  const registerMesh = (mesh: THREE.Mesh, isPartOfHitbox = true) => {
    if (isPartOfHitbox) {
      mesh.userData = { isMonster: true, monsterInstanceId: id };
      bodyMeshes.push(mesh);
    }
    return mesh;
  };

  let isFlying = false;
  let baseHeight = 1.05;
  let hpBarY = 1.65;

  if (def.id === 'mon_coastal_crab') {
    // 🦀 Lv.1 八斗子海蝕岩蟹: Wide armored shell + 6 articulated walking legs + 2 raised pincers + eye stalks
    baseHeight = 0.85;
    hpBarY = 1.15;
    const shellMat = makeMat('#0284c7', '#0369a1', 0.2);
    const jadeMat = makeMat('#10b981', '#10b981', 0.55);
    const legMat = makeMat('#334155');
    const eyeMat = new THREE.MeshBasicMaterial({ color: '#fef08a' });

    const shell = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.36, 0.72), shellMat));
    shell.position.set(0, 0.32, 0);
    group.add(shell);

    // Jade crystal ridge on crab back
    const crest = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.34), jadeMat));
    crest.position.set(0, 0.55, -0.05);
    group.add(crest);

    // Eye stalks
    [-0.22, 0.22].forEach((ex) => {
      const stalk = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.2, 0.1), legMat));
      stalk.position.set(ex, 0.55, 0.28);
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.08), eyeMat);
      eye.position.set(ex, 0.64, 0.32);
      group.add(stalk, eye);
    });

    // 2 Snapping pincer arms
    [-0.52, 0.52].forEach((px) => {
      const claw = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.44), makeMat('#0ea5e9', '#0284c7', 0.3)));
      claw.position.set(px, 0.38, 0.46);
      group.add(claw);
      limbs.push(claw);
    });

    // 6 Articulated legs
    [-0.22, 0, 0.22].forEach((lz) => {
      [-0.56, 0.56].forEach((lx) => {
        const leg = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.12), legMat));
        leg.position.set(lx, 0.14, lz);
        group.add(leg);
        limbs.push(leg);
      });
    });
  } else if (def.id === 'mon_tunnel_bats') {
    // 🦇 Lv.2 狸掘暗坑沼氣蝠群: Hovering dark violet body + 2 wide flapping wings + glowing amber eyes
    isFlying = true;
    baseHeight = 2.15;
    hpBarY = 1.0;
    const bodyMat = makeMat('#4c1d95', '#581c87', 0.25);
    const wingMat = makeMat('#7c3aed', '#6d28d9', 0.2);
    const eyeMat = new THREE.MeshBasicMaterial({ color: '#fb923c' });

    const body = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.46, 0.42), bodyMat));
    group.add(body);

    // Pointed ears
    [-0.14, 0.14].forEach((ex) => {
      const ear = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.08), bodyMat));
      ear.position.set(ex, 0.3, 0.05);
      group.add(ear);
    });

    // Glowing eyes
    [-0.1, 0.1].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.05), eyeMat);
      eye.position.set(ex, 0.06, 0.22);
      group.add(eye);
    });

    // Flapping wing pivots
    [-1, 1].forEach((side) => {
      const wingPivot = new THREE.Group();
      wingPivot.position.set(side * 0.22, 0.05, 0);
      const wing = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.08, 0.38), wingMat));
      wing.position.set(side * 0.33, 0, 0);
      wingPivot.add(wing);
      group.add(wingPivot);
      limbs.push(wingPivot);
    });
  } else if (def.id === 'mon_rain_wisp') {
    // ⚡ Lv.3 雨都雷霧幽靈: Floating cyan spirit + hooded crown + 3 orbiting electric lightning cubes
    isFlying = true;
    baseHeight = 1.9;
    hpBarY = 1.35;
    const bodyMat = makeMat('#0284c7', '#38bdf8', 0.55);
    const coreMat = makeMat('#0f172a', '#0ea5e9', 0.35);
    const eyeMat = new THREE.MeshBasicMaterial({ color: '#fef08a' });

    const head = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.56), bodyMat));
    head.position.set(0, 0.42, 0);
    const torso = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.42), coreMat));
    torso.position.set(0, -0.15, 0);
    const tail = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.22), bodyMat));
    tail.position.set(0, -0.62, 0);
    group.add(head, torso, tail);

    [-0.14, 0.14].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.06), eyeMat);
      eye.position.set(ex, 0.44, 0.29);
      group.add(eye);
    });

    for (let i = 0; i < 3; i++) {
      const spark = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), makeMat('#7dd3fc', '#38bdf8', 0.9)));
      group.add(spark);
      orbiters.push(spark);
    }
  } else if (def.id === 'mon_mushan_golem') {
    // 🗿 Lv.3 木山煤層石魔: Classic Minecraft Iron-Golem heavy coal-rock warrior with swinging arms & stomping legs!
    baseHeight = 0.52;
    hpBarY = 2.05;
    const rockMat = makeMat('#292524', '#44403c', 0.15);
    const veinMat = makeMat('#f59e0b', '#f59e0b', 0.7);
    const eyeMat = new THREE.MeshBasicMaterial({ color: '#fb923c' });

    const torso = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.86, 0.56), rockMat));
    torso.position.set(0, 1.02, 0);
    const chestVein = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.26, 0.6), veinMat));
    chestVein.position.set(0, 1.06, 0);
    const head = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.48, 0.48), rockMat));
    head.position.set(0, 1.66, 0.04);
    group.add(torso, chestVein, head);

    [-0.12, 0.12].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.05), eyeMat);
      eye.position.set(ex, 1.68, 0.29);
      group.add(eye);
    });

    // Heavy swinging arms
    [-0.64, 0.64].forEach((ax) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(ax, 1.38, 0);
      const arm = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.92, 0.3), rockMat));
      arm.position.set(0, -0.4, 0);
      armPivot.add(arm);
      group.add(armPivot);
      limbs.push(armPivot);
    });

    // Stomping legs
    [-0.24, 0.24].forEach((lx) => {
      const legPivot = new THREE.Group();
      legPivot.position.set(lx, 0.6, 0);
      const leg = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.62, 0.34), rockMat));
      leg.position.set(0, -0.3, 0);
      legPivot.add(leg);
      group.add(legPivot);
      limbs.push(legPivot);
    });
  } else if (def.id === 'mon_kiln_spirit') {
    // 👹 Lv.4 瑪西焦炭窯炎靈: Minecraft Blaze-inspired fiery core + 4 spinning glowing fire rods!
    isFlying = true;
    baseHeight = 1.95;
    hpBarY = 1.35;
    const headMat = makeMat('#991b1b', '#ef4444', 0.65);
    const rodMat = makeMat('#fb923c', '#f97316', 0.85);
    const eyeMat = new THREE.MeshBasicMaterial({ color: '#fef08a' });

    const head = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.58, 0.58), headMat));
    head.position.set(0, 0.35, 0);
    const core = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.72, 0.26), makeMat('#431407', '#ea580c', 0.4)));
    core.position.set(0, -0.25, 0);
    group.add(head, core);

    [-0.15, 0.15].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.06), eyeMat);
      eye.position.set(ex, 0.38, 0.3);
      group.add(eye);
    });

    for (let i = 0; i < 4; i++) {
      const rod = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.68, 0.14), rodMat));
      group.add(rod);
      orbiters.push(rod);
    }
  } else {
    // 👾 Lv.5 百年炭柱折光魔像 Boss: Towering obsidian-purple Void Crystal Boss with crown & orbiting Rift Crystals!
    baseHeight = 0.52;
    hpBarY = 2.45;
    const obsidianMat = makeMat('#1e1b4b', '#3b0764', 0.45);
    const crystalMat = makeMat('#c084fc', '#a855f7', 0.85);
    const eyeMat = new THREE.MeshBasicMaterial({ color: '#f43f5e' });

    const torso = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.0, 0.66), obsidianMat));
    torso.position.set(0, 1.2, 0);
    const coreCrystal = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.72), crystalMat));
    coreCrystal.position.set(0, 1.24, 0);
    const head = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.56, 0.56), obsidianMat));
    head.position.set(0, 1.96, 0);
    group.add(torso, coreCrystal, head);

    // Horned crystal crown
    [-0.24, 0.24].forEach((hx) => {
      const horn = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 0.14), crystalMat));
      horn.position.set(hx, 2.34, 0);
      group.add(horn);
    });

    [-0.15, 0.15].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.06), eyeMat);
      eye.position.set(ex, 1.98, 0.29);
      group.add(eye);
    });

    // Huge crystal fists
    [-0.76, 0.76].forEach((ax) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(ax, 1.58, 0);
      const arm = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.05, 0.34), obsidianMat));
      arm.position.set(0, -0.45, 0);
      const fist = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.38), crystalMat));
      fist.position.set(0, -0.95, 0);
      armPivot.add(arm, fist);
      group.add(armPivot);
      limbs.push(armPivot);
    });

    // Heavy pillar legs
    [-0.28, 0.28].forEach((lx) => {
      const legPivot = new THREE.Group();
      legPivot.position.set(lx, 0.72, 0);
      const leg = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.72, 0.38), obsidianMat));
      leg.position.set(0, -0.35, 0);
      legPivot.add(leg);
      group.add(legPivot);
      limbs.push(legPivot);
    });

    // 4 orbiting Rift Crystals
    for (let i = 0; i < 4; i++) {
      const shard = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.32, 0.16), crystalMat));
      group.add(shard);
      orbiters.push(shard);
    }
  }

  // Floating 3D Overhead HP Bar (always faces camera!)
  const hpBarGroup = new THREE.Group();
  hpBarGroup.position.set(0, hpBarY, 0);
  const bgBar = new THREE.Mesh(
    new THREE.PlaneGeometry(1.16, 0.14),
    new THREE.MeshBasicMaterial({ color: '#0f172a', side: THREE.DoubleSide })
  );
  const hpBarFill = new THREE.Mesh(
    new THREE.PlaneGeometry(1.1, 0.09),
    new THREE.MeshBasicMaterial({ color: '#ef4444', side: THREE.DoubleSide })
  );
  hpBarFill.position.z = 0.01;
  hpBarGroup.add(bgBar, hpBarFill);
  group.add(hpBarGroup);

  const pos = new THREE.Vector3(spawnPos.x, baseHeight, spawnPos.z);
  group.position.copy(pos);

  const randomAngle = Math.random() * Math.PI * 2;
  return {
    id,
    def,
    group,
    hpBarFill,
    hpBarGroup,
    bodyMeshes,
    limbs,
    orbiters,
    pos,
    vel: new THREE.Vector3(),
    facingYaw: randomAngle,
    wanderDir: new THREE.Vector3(Math.sin(randomAngle), 0, Math.cos(randomAngle)),
    wanderTimer: 2 + Math.random() * 2,
    hp: def.maxHp,
    maxHp: def.maxHp,
    attackCooldown: 1.0,
    hurtFlashTimer: 0,
    isFlying,
    baseHeight,
    walkPhase: Math.random() * 6,
  };
}

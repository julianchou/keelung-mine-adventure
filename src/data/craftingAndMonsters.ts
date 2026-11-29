import {
  CoalGradeId,
  DistrictName,
  FoodItemDefinition,
  FoodItemId,
  SpecialOreDefinition,
  SpecialOreId,
  WeaponDefinition,
  WeaponId,
  ZoneMonsterDefinition,
} from '../types/game';

export const KEELUNG_FOODS: FoodItemDefinition[] = [
  {
    id: 'soy_milk',
    name: '調和街熱豆漿蛋餅',
    icon: '🥟',
    price: 35,
    healHp: 25,
    origin: '八斗子早餐店',
    description: '熱呼呼的古早味蛋餅配豆漿，平價實惠的小量補血輕食。',
  },
  {
    id: 'sankeng_noodle',
    name: '三坑炭埕古早乾麵',
    icon: '🍜',
    price: 65,
    healHp: 50,
    origin: '三坑龍安街',
    description: '昔日老礦工出坑最愛的一碗油蔥乾麵，快速補充中量生命值！',
  },
  {
    id: 'dingbiansuo',
    name: '基隆廟口鼎邊趖',
    icon: '🍲',
    price: 110,
    healHp: 85,
    origin: '基隆廟口夜市',
    description: '米漿滑嫩搭配金針木耳鮮湯，大幅回復體力，對抗高等怪必備！',
  },
  {
    id: 'butter_crab',
    name: '廟口奶油螃蟹全餐',
    icon: '🦀',
    price: 180,
    healHp: 160,
    origin: '基隆港都名饌',
    description: '香濃奶油與鮮甜海蟹的豪華補血大餐，瞬間將生命值補滿！',
  },
];

export const KEELUNG_FOOD_MAP: Record<FoodItemId, FoodItemDefinition> = KEELUNG_FOODS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<FoodItemId, FoodItemDefinition>
);

export function createEmptyFoodInventory(): Record<FoodItemId, number> {
  return {
    soy_milk: 1, // Start with 1 breakfast pack so player can try eating!
    sankeng_noodle: 0,
    dingbiansuo: 0,
    butter_crab: 0,
  };
}

export const SPECIAL_ORES: SpecialOreDefinition[] = [
  {
    id: 'rift_crystal',
    name: '折光界石',
    icon: '🌀',
    color: '#a855f7',
    rarity: '傳說',
    sellPrice: 260,
    description: '深藏於基隆百年斷層的紫光空間結晶！集齊數量即可合成「黑金時空任意門」，建立永久免費傳送點。',
  },
  {
    id: 'black_steel',
    name: '精煉黑鋼砂',
    icon: '🔩',
    color: '#94a3b8',
    rarity: '稀有',
    sellPrice: 90,
    description: '礦坑深層赤鐵與舊輕鐵礦脈融合而成的堅硬金屬，是鍛造各類武器與強化十字鎬的關鍵鍛材。',
  },
  {
    id: 'sulfur_ember',
    name: '硫磺火晶',
    icon: '🔥',
    color: '#f97316',
    rarity: '史詩',
    sellPrice: 145,
    description: '源自基隆火山地熱脈絡的熾熱結晶，可合成高攻擊力的火焰神兵。',
  },
  {
    id: 'thunder_magnetite',
    name: '雷鳴磁鐵礦',
    icon: '⚡',
    color: '#38bdf8',
    rarity: '史詩',
    sellPrice: 155,
    description: '長年吸收雨都雷電的帶電磁鐵礦，能合成雷鳴戰斧與一擊碎岩的超合金雷鳴鎬！',
  },
  {
    id: 'keelung_jade',
    name: '基隆海藍玉',
    icon: '💠',
    color: '#10b981',
    rarity: '稀有',
    sellPrice: 125,
    description: '基隆河谷與濱海岩層孕育的翠綠寶玉，可調製回血生命藥水與提升血量的海藍護符。',
  },
];

export const SPECIAL_ORE_MAP: Record<SpecialOreId, SpecialOreDefinition> = SPECIAL_ORES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SpecialOreId, SpecialOreDefinition>
);

export function createEmptySpecialOres(): Record<SpecialOreId, number> {
  return {
    rift_crystal: 0,
    black_steel: 0,
    sulfur_ember: 0,
    thunder_magnetite: 0,
    keelung_jade: 0,
  };
}

export const PORTAL_CORE_RECIPE: Partial<Record<SpecialOreId | CoalGradeId, number>> = {
  rift_crystal: 3,
  black_steel: 2,
  mushan_coking: 1,
};

export const TURBO_PICKAXE_RECIPE: Partial<Record<SpecialOreId | CoalGradeId, number>> = {
  thunder_magnetite: 2,
  black_steel: 2,
};

export const JADE_POTION_RECIPE: Partial<Record<SpecialOreId | CoalGradeId, number>> = {
  keelung_jade: 1,
  raw_coal: 1,
};

export const JADE_AMULET_RECIPE: Partial<Record<SpecialOreId | CoalGradeId, number>> = {
  keelung_jade: 3,
  golden_coke: 1,
};

export const WEAPONS: WeaponDefinition[] = [
  {
    id: 'iron_pick',
    name: '制式鐵製礦鎬',
    icon: '⛏️',
    attack: 14,
    critChance: 0.1,
    color: '#94a3b8',
    specialEffect: '基礎礦工防身裝備，攻守平衡。',
  },
  {
    id: 'steel_blade',
    name: '黑鋼礦工短刀',
    icon: '🗡️',
    attack: 26,
    critChance: 0.18,
    color: '#cbd5e1',
    specialEffect: '以精煉黑鋼鍛造，斬擊俐落迅速。',
    recipe: { black_steel: 2, raw_coal: 1 },
  },
  {
    id: 'sulfur_sword',
    name: '硫磺烈焰長劍',
    icon: '🔥',
    attack: 40,
    critChance: 0.24,
    color: '#f97316',
    specialEffect: '附帶地熱烈焰灼傷，大幅剋制暗坑岩魔與蝙蝠！',
    recipe: { sulfur_ember: 2, black_steel: 2 },
  },
  {
    id: 'thunder_axe',
    name: '雷鳴磁能戰斧',
    icon: '⚡',
    attack: 58,
    critChance: 0.32,
    color: '#38bdf8',
    specialEffect: '高暴擊電磁雷擊，一斧震碎堅硬甲殼！',
    recipe: { thunder_magnetite: 2, black_steel: 2, keelung_jade: 1 },
  },
  {
    id: 'rift_halberd',
    name: '折光破空戰戟',
    icon: '🌀',
    attack: 84,
    critChance: 0.4,
    color: '#c084fc',
    specialEffect: '融合折光界石與雷火之力的基隆傳說神兵！',
    recipe: { rift_crystal: 2, sulfur_ember: 2, thunder_magnetite: 2 },
  },
];

export const WEAPON_MAP: Record<WeaponId, WeaponDefinition> = WEAPONS.reduce(
  (acc, w) => {
    acc[w.id] = w;
    return acc;
  },
  {} as Record<WeaponId, WeaponDefinition>
);

export const ZONE_MONSTERS: ZoneMonsterDefinition[] = [
  {
    id: 'mon_coastal_crab',
    name: '八斗子海蝕岩蟹',
    title: 'Lv.1 濱海官煤初階怪',
    emoji: '🦀',
    color: '#0ea5e9',
    level: 1,
    maxHp: 52,
    attack: 8,
    attackVariance: 2,
    defense: 0,
    dropsMoney: false,
    rewardMoney: 0,
    drops: ['keelung_jade', 'black_steel'],
    districts: ['中正區'],
    description: '盤踞在八斗子海濱潮濕岩縫的野生石甲蟹。攻擊較溫和、不掉金錢，但會掉落海藍玉與黑鋼砂！',
  },
  {
    id: 'mon_tunnel_bats',
    name: '狸掘暗坑沼氣蝠群',
    title: 'Lv.2 獅球嶺・三坑夜行怪',
    emoji: '🦇',
    color: '#8b5cf6',
    level: 2,
    maxHp: 68,
    attack: 12,
    attackVariance: 3,
    defense: 3,
    dropsMoney: false,
    rewardMoney: 0,
    drops: ['sulfur_ember', 'black_steel'],
    districts: ['仁愛區'],
    description: '棲息於狹窄狸掘古坑的野生蝙蝠群，閃避靈活有微弱防禦；不掉金錢，專掉硫磺火晶！',
  },
  {
    id: 'mon_rain_wisp',
    name: '雨都雷霧幽靈',
    title: 'Lv.3 月眉山山嵐中階怪',
    emoji: '⚡',
    color: '#38bdf8',
    level: 3,
    maxHp: 88,
    attack: 17,
    attackVariance: 4,
    defense: 6,
    dropsMoney: true,
    rewardMoney: 115,
    drops: ['thunder_magnetite', 'keelung_jade', 'rift_crystal'],
    districts: ['信義區'],
    description: '出沒在月眉山細雨濃霧中的帶電幽魂，具雷盾減傷，討伐可拾獲商旅遺落錢袋與雷鳴礦！',
  },
  {
    id: 'mon_mushan_golem',
    name: '木山煤層石魔',
    title: 'Lv.3 大竿林・大武崙重甲怪',
    emoji: '🗿',
    color: '#d97706',
    level: 3,
    maxHp: 98,
    attack: 19,
    attackVariance: 4,
    defense: 9,
    dropsMoney: true,
    rewardMoney: 140,
    drops: ['black_steel', 'thunder_magnetite', 'rift_crystal'],
    districts: ['中山區', '安樂區'],
    description: '由堅硬木山層黑煤與廢棄捲揚機凝聚而成的重甲石魔！高防禦減傷，擊碎後會掉出舊礦金幣！',
  },
  {
    id: 'mon_kiln_spirit',
    name: '瑪西焦炭窯炎靈',
    title: 'Lv.4 暖暖・瑪陵高階烈焰怪',
    emoji: '👹',
    color: '#ef4444',
    level: 4,
    maxHp: 118,
    attack: 24,
    attackVariance: 5,
    defense: 11,
    dropsMoney: false,
    rewardMoney: 0,
    drops: ['sulfur_ember', 'rift_crystal', 'thunder_magnetite'],
    districts: ['暖暖區', '七堵區'],
    description: '誕生於 24 小時悶燒焦炭窯的高階火靈，攻擊灼熱且防禦堅硬！不掉金錢，但掉落大量稀有特殊礦！',
  },
  {
    id: 'mon_rift_boss',
    name: '百年炭柱折光魔像',
    title: 'Lv.5 深層坑道傳說 Boss',
    emoji: '👾',
    color: '#c084fc',
    level: 5,
    maxHp: 165,
    attack: 31,
    attackVariance: 6,
    defense: 15,
    dropsMoney: true,
    rewardMoney: 260,
    drops: ['rift_crystal', 'rift_crystal', 'thunder_magnetite'],
    districts: ['信義區', '七堵區'],
    description: '鎮守深層古坑的 Lv.5 傳說 Boss！厚重護甲大幅減少低階武器傷害，建議鍛造高階神兵並帶足廟口補血美食應戰！',
  },
];

export function getMonsterForDistrict(district: DistrictName, isDeepBossChance = false): ZoneMonsterDefinition {
  if (isDeepBossChance && Math.random() < 0.35) {
    return ZONE_MONSTERS.find((m) => m.id === 'mon_rift_boss')!;
  }
  const matches = ZONE_MONSTERS.filter((m) => m.districts.includes(district));
  if (matches.length === 0) return ZONE_MONSTERS[0];
  return matches[Math.floor(Math.random() * matches.length)];
}

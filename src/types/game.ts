export type ToolId =
  | 'headlamp'
  | 'gas_detector'
  | 'geology_hammer'
  | 'compass'
  | 'uv_camera'
  | 'grappling_kit';

export type DistrictName =
  | '中正區'
  | '中山區'
  | '安樂區'
  | '仁愛區'
  | '信義區'
  | '暖暖區'
  | '七堵區';

export type EraTag = '清治官煤' | '日治財閥' | '戰後黃金期' | '百年跨代';

export interface ToolDefinition {
  id: ToolId;
  name: string;
  shortName: string;
  englishName: string;
  icon: string;
  color: string;
  summary: string;
  usageTip: string;
  historicalNote: string;
}

export interface Clue {
  id: string;
  mineId: string;
  sourceNpcName: string;
  title: string;
  content: string;
  recommendedTool?: ToolId;
  bearingHint?: number; // 0-359 degrees
}

export interface NpcDialogueLine {
  speaker: string;
  text: string;
  highlight?: string;
}

export interface NpcCharacter {
  id: string;
  name: string;
  role: string;
  avatarEmoji: string;
  accentColor: string;
  locationNodeId: string;
  relatedMineId: string;
  greeting: string;
  dialogues: {
    id: string;
    prompt: string;
    reply: string;
    unlockClueId?: string;
  }[];
  afterMineCompleteLine: string;
}

export interface MissionStep {
  id: string;
  title: string;
  description: string;
  requiredTool: ToolId;
  sceneId: string;
  hotspotId: string;
  /** Optional target compass angle (0-359) for compass tasks */
  targetBearing?: number;
  /** Optional trivia/deduction question unlocked upon using tool */
  quiz?: {
    question: string;
    options: string[];
    correctIndex: number;
    hintText: string;
    successText: string;
  };
}

export interface SceneHotspot {
  id: string;
  label: string;
  /** Horizontal position on the panoramic canvas (8 to 92 percent) */
  xPercent: number;
  /** Vertical position on the panoramic canvas (20 to 82 percent) */
  yPercent: number;
  kind: 'mission' | 'inspect' | 'npc' | 'nav';
  requiredTool?: ToolId;
  /** Hidden in darkness unless headlamp is active */
  requiresLight?: boolean;
  /** Hidden unless UV camera is active */
  requiresUv?: boolean;
  /** Hidden unless compass is aligned within +-25 deg of targetBearing */
  targetBearing?: number;
  missionStepId?: string;
  npcId?: string;
  targetSceneId?: string;
  inspectText?: string;
  inspectClueId?: string;
}

export interface StreetViewScene {
  id: string;
  title: string;
  addressLabel: string;
  coords: [number, number];
  imageUrl: string;
  /** CSS filter tint to distinguish exterior vs deep interior */
  atmosphere: 'misty' | 'rainy' | 'dark_tunnel' | 'sunset_ruin' | 'coastal';
  isDark?: boolean;
  /** Initial viewing pan percent (0-100) and compass heading offset */
  initialYaw: number;
  description: string;
  hotspots: SceneHotspot[];
  /** Ground navigation arrows like Google Street View */
  navArrows: {
    label: string;
    direction: 'forward' | 'left' | 'right' | 'back';
    targetSceneId: string;
  }[];
}

export interface MineSite {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  district: DistrictName;
  era: EraTag;
  activeYears: string;
  coalSeam: '木山層' | '石底層' | '木山層／石底層';
  coords: [number, number];
  difficulty: 1 | 2 | 3;
  recommendedTools: ToolId[];
  questTitle: string;
  questBrief: string;
  historicalArchive: string;
  relicName: string;
  relicDescription: string;
  entrySceneId: string;
  steps: MissionStep[];
  /** Ordered node IDs forming route from nearby road hubs */
  connectedNodeIds: string[];
}

export interface MapRoadNode {
  id: string;
  name: string;
  district: DistrictName;
  type: 'hq' | 'road' | 'mine';
  coords: [number, number];
  mineId?: string;
  npcIds: string[];
  streetViewSceneId: string;
  connectedTo: string[];
  description: string;
}

export type MapLayerMode = 'standard' | 'satellite' | 'historical';

export type TransportMode = 'walk' | 'bus' | 'taxi';

export type CoalGradeId = 'raw_coal' | 'shidi_bright' | 'mushan_coking' | 'golden_coke';

export type SpecialOreId =
  | 'rift_crystal'
  | 'sulfur_ember'
  | 'thunder_magnetite'
  | 'keelung_jade'
  | 'black_steel';

export type WeaponId =
  | 'iron_pick'
  | 'steel_blade'
  | 'sulfur_sword'
  | 'thunder_axe'
  | 'rift_halberd';

export interface SpecialOreDefinition {
  id: SpecialOreId;
  name: string;
  icon: string;
  color: string;
  rarity: '稀有' | '史詩' | '傳說';
  sellPrice: number;
  description: string;
}

export interface WeaponDefinition {
  id: WeaponId;
  name: string;
  icon: string;
  attack: number;
  critChance: number;
  color: string;
  specialEffect: string;
  recipe?: Partial<Record<SpecialOreId | CoalGradeId, number>>;
}

export interface PermanentPortal {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  createdAt: number;
}

export type FoodItemId = 'soy_milk' | 'sankeng_noodle' | 'dingbiansuo' | 'butter_crab';

export interface FoodItemDefinition {
  id: FoodItemId;
  name: string;
  icon: string;
  price: number;
  healHp: number;
  origin: string;
  description: string;
}

export interface ZoneMonsterDefinition {
  id: string;
  name: string;
  title: string;
  emoji: string;
  color: string;
  level: 1 | 2 | 3 | 4 | 5;
  maxHp: number;
  attack: number;
  attackVariance: number;
  defense: number;
  dropsMoney: boolean;
  rewardMoney: number;
  drops: SpecialOreId[];
  districts: DistrictName[];
  description: string;
}

export interface CoalGradeDefinition {
  id: CoalGradeId;
  name: string;
  seamTag: string;
  icon: string;
  price: number;
  color: string;
  description: string;
}

export interface TransportModeDefinition {
  id: TransportMode;
  name: string;
  shortName: string;
  icon: string;
  msPerSegment: number;
  baseFare: number;
  farePerSegment: number;
  maxFare?: number;
  speedLabel: string;
  description: string;
  accentColor: string;
}

export interface GameSaveState {
  explorerName: string;
  currentNodeId: string;
  money: number;
  startingMoney: number;
  totalEarnedMoney: number;
  coalInventory: Record<CoalGradeId, number>;
  specialOres: Record<SpecialOreId, number>;
  portalCores: number;
  permanentPortals: PermanentPortal[];
  unlockedWeapons: WeaponId[];
  equippedWeapon: WeaponId;
  hasTurboPickaxe: boolean;
  hasJadeAmulet: boolean;
  potionsCount: number;
  foodInventory: Record<FoodItemId, number>;
  hp: number;
  maxHp: number;
  defeatedMonstersCount: number;
  preferredTransport: TransportMode;
  equippedTools: ToolId[];
  maxToolSlots: number;
  activeTool: ToolId | null;
  visitedNodeIds: string[];
  talkedNpcIds: string[];
  unlockedClueIds: string[];
  completedStepIds: string[];
  completedMineIds: string[];
  collectedRelicMineIds: string[];
  soundEnabled: boolean;
  googleMapsApiKey: string;
  useRealGoogleMaps: boolean;
}

import { createEmptyFoodInventory, createEmptySpecialOres } from '../data/craftingAndMonsters';
import { DEFAULT_STARTING_MONEY, createEmptyCoalInventory } from '../data/economy';
import { DEFAULT_EQUIPPED_TOOLS } from '../data/tools';
import { GameSaveState } from '../types/game';

const STORAGE_KEY = 'keelung_black_gold_adventure_v1';

export function createInitialGameState(customStartingMoney = DEFAULT_STARTING_MONEY): GameSaveState {
  return {
    explorerName: '黑金探險者',
    currentNodeId: 'node_hq',
    money: customStartingMoney,
    startingMoney: customStartingMoney,
    totalEarnedMoney: 0,
    coalInventory: createEmptyCoalInventory(),
    specialOres: createEmptySpecialOres(),
    portalCores: 0,
    permanentPortals: [],
    unlockedWeapons: ['iron_pick'],
    equippedWeapon: 'iron_pick',
    hasTurboPickaxe: false,
    hasJadeAmulet: false,
    potionsCount: 1,
    foodInventory: createEmptyFoodInventory(),
    hp: 100,
    maxHp: 100,
    defeatedMonstersCount: 0,
    preferredTransport: 'bus',
    equippedTools: [...DEFAULT_EQUIPPED_TOOLS],
    maxToolSlots: 3,
    activeTool: DEFAULT_EQUIPPED_TOOLS[0],
    visitedNodeIds: ['node_hq'],
    talkedNpcIds: [],
    unlockedClueIds: [],
    completedStepIds: [],
    completedMineIds: [],
    collectedRelicMineIds: [],
    soundEnabled: true,
    googleMapsApiKey: '',
    useRealGoogleMaps: false,
  };
}

export function loadGameState(): GameSaveState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialGameState();
    const parsed = JSON.parse(raw) as Partial<GameSaveState>;
    const base = createInitialGameState();
    return {
      ...base,
      ...parsed,
      coalInventory: {
        ...base.coalInventory,
        ...(parsed.coalInventory || {}),
      },
      specialOres: {
        ...base.specialOres,
        ...(parsed.specialOres || {}),
      },
      foodInventory: {
        ...base.foodInventory,
        ...(parsed.foodInventory || {}),
      },
    };
  } catch {
    return createInitialGameState();
  }
}

export function saveGameState(state: GameSaveState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

export function clearGameState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

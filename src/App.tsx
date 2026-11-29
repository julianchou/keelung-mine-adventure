import React, { useEffect, useRef, useState } from 'react';
import { ApiKeyModal } from './components/ApiKeyModal';
import { AudioManagerModal } from './components/AudioManagerModal';
import { ClueNotebook } from './components/ClueNotebook';
import { CraftingModal } from './components/CraftingModal';
import { FoodShopModal } from './components/FoodShopModal';
import { MapView } from './components/MapView';
import { MineCompleteModal } from './components/MineCompleteModal';
import { MonsterBattleModal } from './components/MonsterBattleModal';
import { NpcDialogModal } from './components/NpcDialogModal';
import { StartScreen } from './components/StartScreen';
import { StreetViewModal } from './components/StreetViewModal';
import { ToolBeltModal } from './components/ToolBeltModal';
import { TradingPostModal } from './components/TradingPostModal';
import { TransitStreetViewOverlay } from './components/TransitStreetViewOverlay';
import { VoxelMine3DModal } from './components/VoxelMine3DModal';
import { BgmZoneId } from './data/bgmTracks';
import {
  JADE_AMULET_RECIPE,
  JADE_POTION_RECIPE,
  KEELUNG_FOOD_MAP,
  PORTAL_CORE_RECIPE,
  TURBO_PICKAXE_RECIPE,
  WEAPON_MAP,
} from './data/craftingAndMonsters';
import {
  COAL_GRADE_MAP,
  RouteTimeMetrics,
  calculateRouteTimeMetrics,
  calculateTransportFare,
  createEmptyCoalInventory,
  getTotalCoalValue,
  rollMinedCoal,
} from './data/economy';
import { MINE_MAP } from './data/mines';
import { MAP_NODES, MAP_NODE_MAP, NPC_MAP, findShortestPath } from './data/routesAndNpcs';
import {
  CoalGradeId,
  FoodItemId,
  GameSaveState,
  SpecialOreId,
  ToolId,
  TransportMode,
  WeaponId,
  ZoneMonsterDefinition,
} from './types/game';
import { sound } from './utils/sound';
import { fetchRealRoadRoute } from './utils/roadRouting';
import { clearGameState, createInitialGameState, loadGameState, saveGameState } from './utils/storage';

interface ActiveTransitState {
  mode: TransportMode;
  path: string[];
  roadPoints: Array<[number, number]>;
  metrics: RouteTimeMetrics;
  totalFare: number;
}

function consumeRecipe(
  state: GameSaveState,
  recipe: Partial<Record<SpecialOreId | CoalGradeId, number>>
): Pick<GameSaveState, 'specialOres' | 'coalInventory'> | null {
  const nextSpecial = { ...state.specialOres };
  const nextCoal = { ...state.coalInventory };

  for (const [key, req] of Object.entries(recipe)) {
    if (!req) continue;
    if (key in nextSpecial) {
      const k = key as SpecialOreId;
      if ((nextSpecial[k] || 0) < req) return null;
      nextSpecial[k] = (nextSpecial[k] || 0) - req;
    } else {
      const k = key as CoalGradeId;
      if ((nextCoal[k] || 0) < req) return null;
      nextCoal[k] = (nextCoal[k] || 0) - req;
    }
  }
  return { specialOres: nextSpecial, coalInventory: nextCoal };
}

export function App() {
  const [gameState, setGameState] = useState<GameSaveState>(() => loadGameState());
  const [showStartScreen, setShowStartScreen] = useState(true);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>('node_hq');
  const [activeStreetViewSceneId, setActiveStreetViewSceneId] = useState<string | null>(null);
  const [active3DMineId, setActive3DMineId] = useState<string | null>(null);
  const [active3DInitialHotbar, setActive3DInitialHotbar] = useState<'pickaxe' | 'weapon'>('pickaxe');
  const [activeNpcId, setActiveNpcId] = useState<string | null>(null);
  const [activeMonster, setActiveMonster] = useState<ZoneMonsterDefinition | null>(null);

  const [showToolBelt, setShowToolBelt] = useState(false);
  const [showNotebook, setShowNotebook] = useState(false);
  const [showTradingPost, setShowTradingPost] = useState(false);
  const [showFoodShop, setShowFoodShop] = useState(false);
  const [showCrafting, setShowCrafting] = useState(false);
  const [showAudioManager, setShowAudioManager] = useState(false);
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [celebratingMineId, setCelebratingMineId] = useState<string | null>(null);
  const [rescueNotice, setRescueNotice] = useState<string | null>(null);

  const hpRef = useRef(gameState.hp);
  hpRef.current = gameState.hp;

  const [activeTransit, setActiveTransit] = useState<ActiveTransitState | null>(null);
  const [showTransitStreetView, setShowTransitStreetView] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('keelung_transit_streetview_pref');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [transitLivePos, setTransitLivePos] = useState<[number, number] | null>(null);
  const [transitProgressRatio, setTransitProgressRatio] = useState<number>(0);
  const [roadsideEncounters, setRoadsideEncounters] = useState<Array<{ npcId: string; nodeName: string }>>([]);
  const travelTimerRef = useRef<number | null>(null);
  const talkedNpcIdsRef = useRef<string[]>(gameState.talkedNpcIds);
  talkedNpcIdsRef.current = gameState.talkedNpcIds;

  const handleToggleTransitStreetView = (next: boolean) => {
    setShowTransitStreetView(next);
    try {
      window.localStorage.setItem('keelung_transit_streetview_pref', String(next));
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    sound.setEnabled(gameState.soundEnabled);
    saveGameState(gameState);
  }, [gameState]);

  // Dynamically switch 10-zone adaptive BGM
  useEffect(() => {
    let nextZone: BgmZoneId = 'map';
    if (showStartScreen) {
      nextZone = 'title';
    } else if (activeMonster) {
      nextZone = 'battle';
    } else if (active3DMineId) {
      nextZone = 'mine_3d';
    } else if (activeTransit) {
      nextZone =
        activeTransit.mode === 'walk'
          ? 'transit_walk'
          : activeTransit.mode === 'bus'
          ? 'transit_bus'
          : 'transit_taxi';
    } else if (showTradingPost) {
      nextZone = 'trading_post';
    } else if (activeNpcId) {
      nextZone = 'npc_dialog';
    } else if (activeStreetViewSceneId) {
      nextZone = activeStreetViewSceneId.startsWith('sv_road_') ? 'map' : 'streetview_mine';
    }
    sound.playZoneBgm(nextZone);
  }, [
    showStartScreen,
    Boolean(activeMonster),
    active3DMineId,
    activeTransit?.mode,
    Boolean(activeTransit),
    showTradingPost,
    activeNpcId,
    activeStreetViewSceneId,
  ]);

  useEffect(() => {
    return () => {
      if (travelTimerRef.current) window.clearTimeout(travelTimerRef.current);
    };
  }, []);

  const hasSavedProgress =
    gameState.completedStepIds.length > 0 ||
    gameState.unlockedClueIds.length > 0 ||
    gameState.visitedNodeIds.length > 1 ||
    gameState.totalEarnedMoney > 0 ||
    gameState.permanentPortals.length > 0;

  const handleStartGame = (startingMoney: number) => {
    sound.playClick();
    setShowStartScreen(false);
    if (!hasSavedProgress) {
      setGameState((prev) => ({
        ...prev,
        money: startingMoney,
        startingMoney,
      }));
      setShowToolBelt(true);
    }
  };

  const handleResetAndStart = (startingMoney: number) => {
    sound.playClick();
    clearGameState();
    const fresh = createInitialGameState(startingMoney);
    setGameState(fresh);
    setSelectedNodeId('node_hq');
    setShowStartScreen(false);
    setShowToolBelt(true);
  };

  const recordEncounterForNode = (nodeId: string) => {
    const node = MAP_NODE_MAP[nodeId];
    if (!node || node.npcIds.length === 0) return;
    const untalkedList = node.npcIds.filter((id) => !talkedNpcIdsRef.current.includes(id));
    if (untalkedList.length === 0) return;
    setRoadsideEncounters((prev) => {
      const existing = new Set(prev.map((e) => e.npcId));
      const additions = untalkedList
        .filter((id) => !existing.has(id))
        .map((npcId) => ({ npcId, nodeName: node.name }));
      return [...prev, ...additions];
    });
  };

  const isStartingTransitRef = useRef(false);

  const handleNavigateToNode = async (targetNodeId: string, mode: TransportMode) => {
    if (activeTransit || isStartingTransitRef.current || targetNodeId === gameState.currentNodeId) return;
    const path = findShortestPath(gameState.currentNodeId, targetNodeId);
    if (path.length < 2) return;

    const segments = path.length - 1;
    const fare = calculateTransportFare(mode, segments);
    if (gameState.money < fare) return;

    const coordsList = path
      .map((id) => MAP_NODE_MAP[id]?.coords)
      .filter((c): c is [number, number] => Boolean(c));

    isStartingTransitRef.current = true;
    let resolvedRoadPoints: Array<[number, number]> = coordsList;
    try {
      // Hard 4.5s upper bound so departure can NEVER freeze even if Google Maps API / OSRM stalls!
      const realRoute = await Promise.race([
        fetchRealRoadRoute(coordsList, mode, gameState.googleMapsApiKey),
        new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 4500)),
      ]);
      if (realRoute && realRoute.points.length >= 2) {
        resolvedRoadPoints = realRoute.points;
      }
    } catch {
      resolvedRoadPoints = coordsList;
    } finally {
      isStartingTransitRef.current = false;
    }

    const metrics = calculateRouteTimeMetrics(coordsList, mode);

    setGameState((prev) => ({
      ...prev,
      money: Math.max(0, prev.money - fare),
      preferredTransport: mode,
    }));

    setRoadsideEncounters([]);
    setTransitLivePos(resolvedRoadPoints[0] || null);
    setTransitProgressRatio(0);
    setActiveTransit({
      mode,
      path,
      roadPoints: resolvedRoadPoints,
      metrics,
      totalFare: fare,
    });
    sound.playVehicleStep(mode);
  };

  const handleReachTransitNode = (nodeId: string) => {
    setGameState((prev) => ({
      ...prev,
      currentNodeId: nodeId,
      visitedNodeIds: prev.visitedNodeIds.includes(nodeId)
        ? prev.visitedNodeIds
        : [...prev.visitedNodeIds, nodeId],
    }));
    recordEncounterForNode(nodeId);
  };

  const handleArriveTransitDestination = () => {
    if (!activeTransit) return;
    const destId = activeTransit.path[activeTransit.path.length - 1];
    activeTransit.path.slice(1).forEach((id) => recordEncounterForNode(id));
    setGameState((prev) => {
      const visitedSet = new Set(prev.visitedNodeIds);
      activeTransit.path.forEach((id) => visitedSet.add(id));
      return {
        ...prev,
        currentNodeId: destId,
        visitedNodeIds: Array.from(visitedSet),
      };
    });
    setActiveTransit(null);
    setTransitLivePos(null);
    setTransitProgressRatio(0);
    setSelectedNodeId(destId);
  };

  const handleUsePermanentPortal = (targetNodeId: string) => {
    setRoadsideEncounters([]);
    setGameState((prev) => ({
      ...prev,
      currentNodeId: targetNodeId,
      visitedNodeIds: prev.visitedNodeIds.includes(targetNodeId)
        ? prev.visitedNodeIds
        : [...prev.visitedNodeIds, targetNodeId],
    }));
    setSelectedNodeId(targetNodeId);
  };

  const handleStopTransitForNpc = (npcId: string, stopNodeId: string) => {
    if (travelTimerRef.current) window.clearTimeout(travelTimerRef.current);
    setActiveTransit(null);
    setTransitLivePos(null);
    setTransitProgressRatio(0);
    setGameState((prev) => ({
      ...prev,
      currentNodeId: stopNodeId,
      visitedNodeIds: prev.visitedNodeIds.includes(stopNodeId)
        ? prev.visitedNodeIds
        : [...prev.visitedNodeIds, stopNodeId],
    }));
    setSelectedNodeId(stopNodeId);
    handleTalkToNpc(npcId);
  };

  const handleSkipTransit = () => {
    if (!activeTransit) return;
    if (travelTimerRef.current) window.clearTimeout(travelTimerRef.current);
    const { path } = activeTransit;
    const destId = path[path.length - 1];
    path.slice(1).forEach((id) => recordEncounterForNode(id));

    setGameState((prev) => {
      const visitedSet = new Set(prev.visitedNodeIds);
      path.forEach((id) => visitedSet.add(id));
      return {
        ...prev,
        currentNodeId: destId,
        visitedNodeIds: Array.from(visitedSet),
      };
    });
    setActiveTransit(null);
    setTransitLivePos(null);
    setTransitProgressRatio(0);
    setSelectedNodeId(destId);
  };

  const handleEnterStreetView = (sceneId: string, nodeId?: string) => {
    if (nodeId) {
      setGameState((prev) => ({
        ...prev,
        currentNodeId: nodeId,
        visitedNodeIds: prev.visitedNodeIds.includes(nodeId)
          ? prev.visitedNodeIds
          : [...prev.visitedNodeIds, nodeId],
      }));
    }
    setActiveStreetViewSceneId(sceneId);
  };

  const handleChangeStreetViewScene = (nextSceneId: string) => {
    setActiveStreetViewSceneId(nextSceneId);
    const linkedNode = MAP_NODES.find((n) => n.streetViewSceneId === nextSceneId);
    if (linkedNode) {
      setGameState((prev) => ({
        ...prev,
        currentNodeId: linkedNode.id,
        visitedNodeIds: prev.visitedNodeIds.includes(linkedNode.id)
          ? prev.visitedNodeIds
          : [...prev.visitedNodeIds, linkedNode.id],
      }));
      setSelectedNodeId(linkedNode.id);
    }
  };

  const handleMineCoal = (gradeId: CoalGradeId) => {
    setGameState((prev) => ({
      ...prev,
      coalInventory: {
        ...prev.coalInventory,
        [gradeId]: (prev.coalInventory[gradeId] || 0) + 1,
      },
    }));
  };

  const handleMineSpecialOre = (oreId: SpecialOreId) => {
    setGameState((prev) => ({
      ...prev,
      specialOres: {
        ...prev.specialOres,
        [oreId]: (prev.specialOres[oreId] || 0) + 1,
      },
    }));
  };

  const handleSellCoal = (gradeId: CoalGradeId, amount: number) => {
    const grade = COAL_GRADE_MAP[gradeId];
    if (!grade) return;
    setGameState((prev) => {
      const currentCount = prev.coalInventory[gradeId] || 0;
      const sellCount = Math.min(currentCount, amount);
      if (sellCount <= 0) return prev;
      const earned = sellCount * grade.price;
      return {
        ...prev,
        money: prev.money + earned,
        totalEarnedMoney: prev.totalEarnedMoney + earned,
        coalInventory: {
          ...prev.coalInventory,
          [gradeId]: currentCount - sellCount,
        },
      };
    });
  };

  const handleSellAllCoal = () => {
    setGameState((prev) => {
      const earned = getTotalCoalValue(prev.coalInventory);
      if (earned <= 0) return prev;
      return {
        ...prev,
        money: prev.money + earned,
        totalEarnedMoney: prev.totalEarnedMoney + earned,
        coalInventory: createEmptyCoalInventory(),
      };
    });
  };

  // Crafting Handlers
  const handleCraftPortalCore = () => {
    setGameState((prev) => {
      const updated = consumeRecipe(prev, PORTAL_CORE_RECIPE);
      if (!updated) return prev;
      return {
        ...prev,
        ...updated,
        portalCores: prev.portalCores + 1,
      };
    });
  };

  const handleCreatePermanentPortal = (fromNodeId: string, toNodeId: string) => {
    setGameState((prev) => {
      const includesCurrentLocation =
        fromNodeId === prev.currentNodeId || toNodeId === prev.currentNodeId;
      if (prev.portalCores <= 0 || !fromNodeId || !toNodeId || fromNodeId === toNodeId || !includesCurrentLocation) {
        return prev;
      }
      const exists = prev.permanentPortals.some(
        (p) =>
          (p.fromNodeId === fromNodeId && p.toNodeId === toNodeId) ||
          (p.fromNodeId === toNodeId && p.toNodeId === fromNodeId)
      );
      if (exists) return prev;
      return {
        ...prev,
        portalCores: prev.portalCores - 1,
        permanentPortals: [
          ...prev.permanentPortals,
          {
            id: `portal_${Date.now()}`,
            fromNodeId,
            toNodeId,
            createdAt: Date.now(),
          },
        ],
      };
    });
  };

  const handleCraftWeapon = (weaponId: WeaponId) => {
    const def = WEAPON_MAP[weaponId];
    if (!def?.recipe) return;
    setGameState((prev) => {
      if (prev.unlockedWeapons.includes(weaponId)) return prev;
      const updated = consumeRecipe(prev, def.recipe!);
      if (!updated) return prev;
      return {
        ...prev,
        ...updated,
        unlockedWeapons: [...prev.unlockedWeapons, weaponId],
        equippedWeapon: weaponId,
      };
    });
  };

  const handleCraftTurboPickaxe = () => {
    setGameState((prev) => {
      if (prev.hasTurboPickaxe) return prev;
      const updated = consumeRecipe(prev, TURBO_PICKAXE_RECIPE);
      if (!updated) return prev;
      return { ...prev, ...updated, hasTurboPickaxe: true };
    });
  };

  const handleCraftPotion = () => {
    setGameState((prev) => {
      const updated = consumeRecipe(prev, JADE_POTION_RECIPE);
      if (!updated) return prev;
      return { ...prev, ...updated, potionsCount: prev.potionsCount + 1 };
    });
  };

  const handleCraftJadeAmulet = () => {
    setGameState((prev) => {
      if (prev.hasJadeAmulet) return prev;
      const updated = consumeRecipe(prev, JADE_AMULET_RECIPE);
      if (!updated) return prev;
      return { ...prev, ...updated, hasJadeAmulet: true, maxHp: 160, hp: 160 };
    });
  };

  const handleBuyFood = (foodId: FoodItemId) => {
    const def = KEELUNG_FOOD_MAP[foodId];
    if (!def) return;
    setGameState((prev) => {
      if (prev.money < def.price) return prev;
      return {
        ...prev,
        money: prev.money - def.price,
        foodInventory: {
          ...prev.foodInventory,
          [foodId]: (prev.foodInventory[foodId] || 0) + 1,
        },
      };
    });
  };

  const handleEatFood = (foodId: FoodItemId) => {
    const def = KEELUNG_FOOD_MAP[foodId];
    if (!def) return;
    setGameState((prev) => {
      const count = prev.foodInventory[foodId] || 0;
      if (count <= 0 || prev.hp >= prev.maxHp) return prev;
      return {
        ...prev,
        hp: Math.min(prev.maxHp, prev.hp + def.healHp),
        foodInventory: {
          ...prev.foodInventory,
          [foodId]: count - 1,
        },
      };
    });
  };

  const handleMonsterVictory = (rewardMoney: number, droppedOres: SpecialOreId[]) => {
    setGameState((prev) => {
      const nextSpecial = { ...prev.specialOres };
      droppedOres.forEach((ore) => {
        nextSpecial[ore] = (nextSpecial[ore] || 0) + 1;
      });
      return {
        ...prev,
        money: prev.money + rewardMoney,
        totalEarnedMoney: prev.totalEarnedMoney + rewardMoney,
        specialOres: nextSpecial,
        defeatedMonstersCount: prev.defeatedMonstersCount + 1,
      };
    });
  };

  const handlePlayerDamagedIn3D = (damage: number) => {
    const nextHp = Math.max(0, hpRef.current - damage);
    if (nextHp <= 0) {
      if (document.pointerLockElement) {
        document.exitPointerLock();
      }
      setActive3DMineId(null);
      setActiveStreetViewSceneId(null);
      setActiveMonster(null);
      setSelectedNodeId('node_hq');
      setRescueNotice(
        '💀 你在礦坑中體力耗盡倒下了！基隆礦坑救援隊已將你緊急護送回【基隆火車站】並恢復滿血，建議先到「🍜 廟口商店」買補血美食，或到「🔥 合成工坊」鍛造更強武器再進坑！'
      );
      setGameState((prev) => ({
        ...prev,
        hp: prev.maxHp,
        currentNodeId: 'node_hq',
      }));
      return;
    }
    hpRef.current = nextHp;
    setGameState((prev) => ({ ...prev, hp: Math.max(0, prev.hp - damage) }));
  };

  const handleMonsterDefeat = () => {
    setGameState((prev) => ({
      ...prev,
      hp: prev.maxHp,
      currentNodeId: 'node_hq',
    }));
    setActive3DMineId(null);
    setActiveStreetViewSceneId(null);
    setSelectedNodeId('node_hq');
  };

  const handleToggleTool = (toolId: ToolId) => {
    setGameState((prev) => {
      const exists = prev.equippedTools.includes(toolId);
      if (exists) {
        if (prev.equippedTools.length <= 1) return prev;
        const nextTools = prev.equippedTools.filter((id) => id !== toolId);
        return {
          ...prev,
          equippedTools: nextTools,
          activeTool: prev.activeTool === toolId ? nextTools[0] : prev.activeTool,
        };
      } else {
        if (prev.equippedTools.length >= prev.maxToolSlots) {
          const nextTools = [...prev.equippedTools.slice(1), toolId];
          return { ...prev, equippedTools: nextTools, activeTool: toolId };
        }
        return { ...prev, equippedTools: [...prev.equippedTools, toolId], activeTool: toolId };
      }
    });
  };

  const handleToggleMaxSlots = () => {
    setGameState((prev) => {
      const nextMax = prev.maxToolSlots === 6 ? 3 : 6;
      const nextTools =
        nextMax === 6
          ? (['headlamp', 'gas_detector', 'geology_hammer', 'compass', 'uv_camera', 'grappling_kit'] as ToolId[])
          : prev.equippedTools.slice(0, 3);
      return {
        ...prev,
        maxToolSlots: nextMax,
        equippedTools: nextTools,
        activeTool: nextTools.includes(prev.activeTool || 'headlamp') ? prev.activeTool : nextTools[0],
      };
    });
  };

  const handleTalkToNpc = (npcId: string) => {
    setRoadsideEncounters((prev) => prev.filter((e) => e.npcId !== npcId));
    setActiveNpcId(npcId);
    setGameState((prev) => ({
      ...prev,
      talkedNpcIds: prev.talkedNpcIds.includes(npcId) ? prev.talkedNpcIds : [...prev.talkedNpcIds, npcId],
    }));
  };

  const handleUnlockClue = (clueId: string) => {
    setGameState((prev) => ({
      ...prev,
      unlockedClueIds: prev.unlockedClueIds.includes(clueId)
        ? prev.unlockedClueIds
        : [...prev.unlockedClueIds, clueId],
    }));
  };

  const handleCompleteStep = (mineId: string, stepId: string) => {
    const mine = MINE_MAP[mineId];
    if (!mine) return;
    const bonusCoal = rollMinedCoal(mine.coalSeam);

    setGameState((prev) => {
      const alreadyDone = prev.completedStepIds.includes(stepId);
      const nextSteps = alreadyDone ? prev.completedStepIds : [...prev.completedStepIds, stepId];
      const allMineStepsDone = mine.steps.every((s) => nextSteps.includes(s.id));
      const newlyCompletedMine = allMineStepsDone && !prev.completedMineIds.includes(mineId);

      if (newlyCompletedMine) {
        sound.playMissionComplete();
        window.setTimeout(() => setCelebratingMineId(mineId), 420);
      }

      return {
        ...prev,
        completedStepIds: nextSteps,
        completedMineIds: newlyCompletedMine ? [...prev.completedMineIds, mineId] : prev.completedMineIds,
        collectedRelicMineIds: newlyCompletedMine
          ? [...prev.collectedRelicMineIds, mineId]
          : prev.collectedRelicMineIds,
        coalInventory: alreadyDone
          ? prev.coalInventory
          : { ...prev.coalInventory, [bonusCoal]: (prev.coalInventory[bonusCoal] || 0) + 1 },
      };
    });
  };

  const handleJumpToMine = (mineId: string) => {
    const node = MAP_NODES.find((n) => n.mineId === mineId);
    if (node) {
      setActiveStreetViewSceneId(null);
      setActive3DMineId(null);
      setSelectedNodeId(node.id);
    }
  };

  const active3DMine = active3DMineId ? MINE_MAP[active3DMineId] : null;

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      {showStartScreen && (
        <StartScreen
          hasSavedProgress={hasSavedProgress}
          completedMinesCount={gameState.completedMineIds.length}
          currentMoney={gameState.money}
          onStartGame={handleStartGame}
          onResetAndStart={handleResetAndStart}
        />
      )}

      <MapView
        gameState={gameState}
        selectedNodeId={selectedNodeId}
        isTraveling={Boolean(activeTransit)}
        travelPath={activeTransit?.path || []}
        travelRoadPoints={activeTransit?.roadPoints || []}
        travelMode={activeTransit?.mode || gameState.preferredTransport}
        transitLivePos={transitLivePos}
        transitProgressRatio={transitProgressRatio}
        showTransitStreetView={showTransitStreetView}
        onToggleTransitStreetView={handleToggleTransitStreetView}
        onSelectNode={setSelectedNodeId}
        onSelectTransport={(mode) => setGameState((prev) => ({ ...prev, preferredTransport: mode }))}
        onNavigateToNode={handleNavigateToNode}
        onUsePortal={handleUsePermanentPortal}
        onEnterStreetView={handleEnterStreetView}
        onEnter3DMine={(mineId) => {
          setActive3DInitialHotbar('pickaxe');
          setActive3DMineId(mineId);
        }}
        onOpenTradingPost={() => setShowTradingPost(true)}
        onOpenFoodShop={() => setShowFoodShop(true)}
        onOpenCrafting={() => setShowCrafting(true)}
        onEncounterMonster={() => {
          // Enter the 3D Minecraft mine directly with forged weapon ready for real-time 3D combat!
          const currentMineNode = MAP_NODES.find((n) => n.id === gameState.currentNodeId && n.mineId);
          const targetMineId = currentMineNode?.mineId || 'mine_badouzi';
          setActive3DInitialHotbar('weapon');
          setActive3DMineId(targetMineId);
        }}
        onTalkToNpc={handleTalkToNpc}
        onOpenToolBelt={() => setShowToolBelt(true)}
        onOpenNotebook={() => setShowNotebook(true)}
        onOpenAudioManager={() => setShowAudioManager(true)}
        onToggleSound={() => setGameState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
        onOpenApiKeyModal={() => setShowApiKeyModal(true)}
      />

      {activeTransit && (
        <TransitStreetViewOverlay
          gameState={gameState}
          mode={activeTransit.mode}
          path={activeTransit.path}
          roadPoints={activeTransit.roadPoints}
          metrics={activeTransit.metrics}
          totalFare={activeTransit.totalFare}
          talkedNpcIds={gameState.talkedNpcIds}
          googleMapsApiKey={gameState.googleMapsApiKey}
          showStreetView={showTransitStreetView}
          onToggleStreetView={handleToggleTransitStreetView}
          onProgressUpdate={(pos, ratio) => {
            setTransitLivePos(pos);
            setTransitProgressRatio(ratio);
          }}
          onReachNode={handleReachTransitNode}
          onArriveDestination={handleArriveTransitDestination}
          onStopForNpc={handleStopTransitForNpc}
          onSkipToDestination={handleSkipTransit}
        />
      )}

      {roadsideEncounters.length > 0 && !activeStreetViewSceneId && !activeTransit && !active3DMine && !activeMonster && (
        <div
          style={{
            position: 'fixed',
            top: 108,
            right: 14,
            zIndex: 1300,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            maxWidth: 'min(440px, calc(100vw - 28px))',
          }}
        >
          {roadsideEncounters.map((enc) => {
            const npc = NPC_MAP[enc.npcId];
            if (!npc) return null;
            return (
              <div
                key={enc.npcId}
                style={{
                  background: 'linear-gradient(135deg, rgba(30, 58, 138, 0.96), rgba(49, 46, 129, 0.96))',
                  border: '2px solid #fde047',
                  borderRadius: 16,
                  padding: '10px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  boxShadow: '0 12px 32px rgba(0,0,0,0.5)',
                }}
              >
                <span style={{ fontSize: 26 }}>{npc.avatarEmoji}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 11, color: '#fde047', fontWeight: 800 }}>
                    沿途遇見在地人（{enc.nodeName}）
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#fff' }}>
                    {npc.name} 有礦坑提示！
                  </div>
                </div>
                <button
                  onClick={() => handleTalkToNpc(enc.npcId)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 999,
                    background: '#fbbc04',
                    color: '#111827',
                    fontSize: 12,
                    fontWeight: 900,
                    whiteSpace: 'nowrap',
                  }}
                >
                  停下打聽
                </button>
                <button
                  onClick={() => setRoadsideEncounters((prev) => prev.filter((e) => e.npcId !== enc.npcId))}
                  title="略過"
                  style={{ fontSize: 14, color: '#cbd5e1', padding: '2px 5px' }}
                >
                  ✕
                </button>
              </div>
            );
          })}
        </div>
      )}

      {activeStreetViewSceneId && !active3DMine && (
        <StreetViewModal
          sceneId={activeStreetViewSceneId}
          gameState={gameState}
          onCloseToMap={() => setActiveStreetViewSceneId(null)}
          onChangeScene={handleChangeStreetViewScene}
          onSelectActiveTool={(toolId) => setGameState((prev) => ({ ...prev, activeTool: toolId }))}
          onCompleteStep={handleCompleteStep}
          onEnter3DMine={(mineId) => setActive3DMineId(mineId)}
          onTalkToNpc={handleTalkToNpc}
          onOpenToolBelt={() => setShowToolBelt(true)}
          onOpenNotebook={() => setShowNotebook(true)}
          onOpenFoodShop={() => setShowFoodShop(true)}
          onOpenTradingPost={() => setShowTradingPost(true)}
          onOpenCrafting={() => setShowCrafting(true)}
        />
      )}

      {active3DMine && (
        <VoxelMine3DModal
          mine={active3DMine}
          initialHotbar={active3DInitialHotbar}
          hp={gameState.hp}
          maxHp={gameState.maxHp}
          coalInventory={gameState.coalInventory}
          specialOres={gameState.specialOres}
          foodInventory={gameState.foodInventory}
          potionsCount={gameState.potionsCount}
          equippedWeaponId={gameState.equippedWeapon}
          hasTurboPickaxe={gameState.hasTurboPickaxe}
          hasJadeAmulet={gameState.hasJadeAmulet}
          onMineCoal={handleMineCoal}
          onMineSpecialOre={handleMineSpecialOre}
          onPlayerDamaged={handlePlayerDamagedIn3D}
          onMonsterKilled={handleMonsterVictory}
          onEatFood={handleEatFood}
          onUsePotion={() =>
            setGameState((prev) => ({
              ...prev,
              hp: Math.min(prev.maxHp, prev.hp + 70),
              potionsCount: Math.max(0, prev.potionsCount - 1),
            }))
          }
          onOpenCrafting={() => setShowCrafting(true)}
          onOpenFoodShop={() => setShowFoodShop(true)}
          onClose={() => setActive3DMineId(null)}
        />
      )}

      {activeMonster && (
        <MonsterBattleModal
          monster={activeMonster}
          playerHp={gameState.hp}
          playerMaxHp={gameState.maxHp}
          equippedWeaponId={gameState.equippedWeapon}
          potionsCount={gameState.potionsCount}
          foodInventory={gameState.foodInventory}
          onUpdatePlayerHp={(nextHp) => setGameState((prev) => ({ ...prev, hp: nextHp }))}
          onUsePotion={() =>
            setGameState((prev) => ({ ...prev, potionsCount: Math.max(0, prev.potionsCount - 1) }))
          }
          onEatFood={handleEatFood}
          onVictory={handleMonsterVictory}
          onDefeat={handleMonsterDefeat}
          onFlee={() => setActiveMonster(null)}
        />
      )}

      {showFoodShop && (
        <FoodShopModal
          money={gameState.money}
          hp={gameState.hp}
          maxHp={gameState.maxHp}
          foodInventory={gameState.foodInventory}
          onBuyFood={handleBuyFood}
          onEatFood={handleEatFood}
          onClose={() => setShowFoodShop(false)}
        />
      )}

      {showCrafting && (
        <CraftingModal
          gameState={gameState}
          onCraftPortalCore={handleCraftPortalCore}
          onCreatePermanentPortal={handleCreatePermanentPortal}
          onUsePortal={(targetNodeId) => {
            setShowCrafting(false);
            setActive3DMineId(null);
            setActiveStreetViewSceneId(null);
            handleUsePermanentPortal(targetNodeId);
          }}
          onCraftWeapon={handleCraftWeapon}
          onEquipWeapon={(weaponId) => setGameState((prev) => ({ ...prev, equippedWeapon: weaponId }))}
          onCraftTurboPickaxe={handleCraftTurboPickaxe}
          onCraftPotion={handleCraftPotion}
          onCraftJadeAmulet={handleCraftJadeAmulet}
          onClose={() => setShowCrafting(false)}
        />
      )}

      {showTradingPost && (
        <TradingPostModal
          isAtStation={gameState.currentNodeId === 'node_hq'}
          money={gameState.money}
          totalEarnedMoney={gameState.totalEarnedMoney}
          coalInventory={gameState.coalInventory}
          onSellCoal={handleSellCoal}
          onSellAllCoal={handleSellAllCoal}
          onLocateStation={() => {
            setActiveStreetViewSceneId(null);
            setActive3DMineId(null);
            setSelectedNodeId('node_hq');
          }}
          onClose={() => setShowTradingPost(false)}
        />
      )}

      {showToolBelt && (
        <ToolBeltModal
          equippedTools={gameState.equippedTools}
          maxToolSlots={gameState.maxToolSlots}
          onToggleTool={handleToggleTool}
          onToggleMaxSlots={handleToggleMaxSlots}
          onClose={() => setShowToolBelt(false)}
        />
      )}

      {activeNpcId && (
        <NpcDialogModal
          npcId={activeNpcId}
          soundEnabled={gameState.soundEnabled}
          unlockedClueIds={gameState.unlockedClueIds}
          completedMineIds={gameState.completedMineIds}
          onUnlockClue={handleUnlockClue}
          onClose={() => setActiveNpcId(null)}
        />
      )}

      {showNotebook && (
        <ClueNotebook
          gameState={gameState}
          onJumpToMine={handleJumpToMine}
          onClose={() => setShowNotebook(false)}
        />
      )}

      {showAudioManager && (
        <AudioManagerModal
          soundEnabled={gameState.soundEnabled}
          onToggleSound={() => setGameState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
          onClose={() => setShowAudioManager(false)}
        />
      )}

      {showApiKeyModal && (
        <ApiKeyModal
          apiKey={gameState.googleMapsApiKey}
          onSaveApiKey={(key) =>
            setGameState((prev) => ({ ...prev, googleMapsApiKey: key, useRealGoogleMaps: Boolean(key) }))
          }
          onResetProgress={() => {
            clearGameState();
            setGameState(createInitialGameState());
            setActiveStreetViewSceneId(null);
            setActive3DMineId(null);
            setActiveMonster(null);
            setSelectedNodeId('node_hq');
          }}
          onClose={() => setShowApiKeyModal(false)}
        />
      )}

      {celebratingMineId && (
        <MineCompleteModal
          mineId={celebratingMineId}
          completedCount={gameState.completedMineIds.length}
          onClose={() => setCelebratingMineId(null)}
        />
      )}

      {rescueNotice && (
        <div className="modal-backdrop" onClick={() => setRescueNotice(null)}>
          <div
            className="panel-card"
            style={{
              width: 'min(480px, 100%)',
              padding: 26,
              textAlign: 'center',
              border: '2px solid #ef4444',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ fontSize: 54, marginBottom: 10 }}>🚑</div>
            <h2 style={{ fontSize: 21, fontWeight: 900, color: '#fca5a5', marginBottom: 10 }}>
              礦坑救援隊緊急送返基隆火車站
            </h2>
            <p style={{ fontSize: 14, color: '#e2e8f0', lineHeight: 1.7, marginBottom: 20 }}>
              {rescueNotice}
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                onClick={() => {
                  setRescueNotice(null);
                  setShowFoodShop(true);
                }}
                style={{
                  padding: '10px 18px',
                  borderRadius: 999,
                  background: 'linear-gradient(135deg, #f59e0b, #ea580c)',
                  color: '#fff',
                  fontSize: 13,
                  fontWeight: 900,
                }}
              >
                🍜 立刻逛廟口補血商店
              </button>
              <button
                onClick={() => setRescueNotice(null)}
                style={{
                  padding: '10px 18px',
                  borderRadius: 999,
                  background: '#1a73e8',
                  color: '#fff',
                  fontSize: 13,
                  fontWeight: 800,
                }}
              >
                回到基隆火車站地圖
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

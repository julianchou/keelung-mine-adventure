import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  BookOpen,
  Coins,
  Compass,
  Eye,
  Flame,
  Heart,
  KeyRound,
  Layers,
  LocateFixed,
  MapPin,
  Minus,
  Music,
  Navigation,
  Pickaxe,
  Plus,
  Search,
  Sparkles,
  Sword,
  Volume2,
  VolumeX,
  Wrench,
  X,
} from 'lucide-react';
import { WEAPON_MAP, getMonsterForDistrict } from '../data/craftingAndMonsters';
import {
  TRANSPORT_MAP,
  TRANSPORT_MODES,
  calculateRouteTimeMetrics,
  calculateTransportFare,
  getTotalCoalCount,
} from '../data/economy';
import { MINE_MAP, MINE_SITES } from '../data/mines';
import { MAP_NODES, MAP_NODE_MAP, NPCS, NPC_MAP, findShortestPath } from '../data/routesAndNpcs';
import { STREET_VIEW_MAP } from '../data/streetViews';
import { TOOL_MAP } from '../data/tools';
import { GameSaveState, MapLayerMode, MapRoadNode, TransportMode, ZoneMonsterDefinition } from '../types/game';
import { fetchRealRoadRoute } from '../utils/roadRouting';
import { sound } from '../utils/sound';
import { ExplorerStatusBar } from './ExplorerStatusBar';

interface MapViewProps {
  gameState: GameSaveState;
  selectedNodeId: string | null;
  isTraveling: boolean;
  travelPath: string[];
  travelRoadPoints: Array<[number, number]>;
  travelMode: TransportMode;
  transitLivePos: [number, number] | null;
  transitProgressRatio: number;
  showTransitStreetView: boolean;
  onToggleTransitStreetView: (next: boolean) => void;
  onSelectNode: (nodeId: string | null) => void;
  onSelectTransport: (mode: TransportMode) => void;
  onNavigateToNode: (targetNodeId: string, mode: TransportMode) => void;
  onUsePortal: (targetNodeId: string) => void;
  onEnterStreetView: (sceneId: string, nodeId?: string) => void;
  onEnter3DMine: (mineId: string) => void;
  onOpenTradingPost: () => void;
  onOpenFoodShop: () => void;
  onOpenCrafting: () => void;
  onEncounterMonster: (monster: ZoneMonsterDefinition) => void;
  onTalkToNpc: (npcId: string) => void;
  onOpenToolBelt: () => void;
  onOpenNotebook: () => void;
  onOpenAudioManager: () => void;
  onToggleSound: () => void;
  onOpenApiKeyModal: () => void;
}

type QuickFilter = 'all' | 'todo' | 'npc' | 'west' | 'east' | 'south';

const TILE_LAYERS: Record<MapLayerMode, { url: string; attribution: string; label: string }> = {
  standard: {
    url: 'https://wmts.nlsc.gov.tw/wmts/EMAP/default/GoogleMapsCompatible/{z}/{y}/{x}',
    attribution: '&copy; 內政部國土測繪中心 NLSC｜基隆黑金模擬地圖',
    label: '標準地圖',
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri Satellite｜基隆實景衛星',
    label: '衛星影像',
  },
  historical: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap｜基隆百年煤田古圖',
    label: '礦業古圖',
  },
};

const SHORT_MINE_LABELS: Record<string, string> = {
  mine_badouzi: '八斗子·清國井',
  mine_daganlin: '大竿林·木山礦',
  mine_dawulun: '大武崙·宏益礦',
  mine_shiqiuling: '獅球嶺·志定礦',
  mine_sankeng: '紅淡山·三坑礦',
  mine_yuemei: '月眉山·大和坑',
  mine_shenao: '深澳坑·榮隆礦',
  mine_laoliaokeng: '暖暖·荖寮坑',
  mine_maling: '瑪陵坑·焦炭窯',
  mine_yourui: '友蚋·福基礦',
};

export const MapView: React.FC<MapViewProps> = ({
  gameState,
  selectedNodeId,
  isTraveling,
  travelPath,
  travelRoadPoints,
  travelMode,
  transitLivePos,
  transitProgressRatio,
  showTransitStreetView,
  onToggleTransitStreetView,
  onSelectNode,
  onSelectTransport,
  onNavigateToNode,
  onUsePortal,
  onEnterStreetView,
  onEnter3DMine,
  onOpenTradingPost,
  onOpenFoodShop,
  onOpenCrafting,
  onEncounterMonster,
  onTalkToNpc,
  onOpenToolBelt,
  onOpenNotebook,
  onOpenAudioManager,
  onToggleSound,
  onOpenApiKeyModal,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const roadLinesLayerRef = useRef<L.LayerGroup | null>(null);
  const portalLinesLayerRef = useRef<L.LayerGroup | null>(null);
  const navRouteLayerRef = useRef<L.LayerGroup | null>(null);
  const travelTrailLayerRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const explorerMarkerRef = useRef<L.Marker | null>(null);

  const [layerMode, setLayerMode] = useState<MapLayerMode>('standard');
  const [searchQuery, setSearchQuery] = useState('');
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');
  const [showLayerMenu, setShowLayerMenu] = useState(false);

  const currentNode = MAP_NODE_MAP[gameState.currentNodeId] || MAP_NODES[0];
  const selectedNode = selectedNodeId ? MAP_NODE_MAP[selectedNodeId] : null;
  const selectedMine = selectedNode?.mineId ? MINE_MAP[selectedNode.mineId] : null;

  // Compute route preview when a node other than current is selected
  const previewPath = useMemo(() => {
    if (travelPath.length > 1) return travelPath;
    if (!selectedNodeId || selectedNodeId === gameState.currentNodeId) return [];
    return findShortestPath(gameState.currentNodeId, selectedNodeId);
  }, [gameState.currentNodeId, selectedNodeId, travelPath]);

  const filteredSearchNodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MAP_NODES.filter((node) => {
      const mine = node.mineId ? MINE_MAP[node.mineId] : null;
      if (quickFilter === 'todo') {
        if (!mine || gameState.completedMineIds.includes(mine.id)) return false;
      } else if (quickFilter === 'npc') {
        if (node.npcIds.length === 0) return false;
      } else if (quickFilter === 'west') {
        if (node.district !== '中山區' && node.district !== '安樂區') return false;
      } else if (quickFilter === 'east') {
        if (node.district !== '中正區' && node.district !== '信義區') return false;
      } else if (quickFilter === 'south') {
        if (node.district !== '仁愛區' && node.district !== '暖暖區' && node.district !== '七堵區') return false;
      }

      if (!q) return true;
      const npcMatch = node.npcIds.some(
        (id) =>
          NPC_MAP[id]?.name.toLowerCase().includes(q) ||
          NPC_MAP[id]?.role.toLowerCase().includes(q)
      );
      return (
        node.name.toLowerCase().includes(q) ||
        node.district.toLowerCase().includes(q) ||
        (mine && (mine.questTitle.toLowerCase().includes(q) || mine.subtitle.toLowerCase().includes(q))) ||
        npcMatch
      );
    });
  }, [searchQuery, quickFilter, gameState.completedMineIds]);

  // Initialize Leaflet Map once
  useEffect(() => {
    if (!mapContainerRef.current || leafletMapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [25.1319, 121.7392],
      zoom: 14,
      minZoom: 11,
      maxZoom: 17,
      zoomControl: false,
    });

    const tile = L.tileLayer(TILE_LAYERS.standard.url, {
      attribution: TILE_LAYERS.standard.attribution,
      maxZoom: 18,
    }).addTo(map);

    tileLayerRef.current = tile;
    roadLinesLayerRef.current = L.layerGroup().addTo(map);
    portalLinesLayerRef.current = L.layerGroup().addTo(map);
    navRouteLayerRef.current = L.layerGroup().addTo(map);
    travelTrailLayerRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);

    // Draw base Keelung road network + historical coal belt overlays (also works offline!)
    const drawnPairs = new Set<string>();
    MAP_NODES.forEach((node) => {
      node.connectedTo.forEach((targetId) => {
        const key = [node.id, targetId].sort().join('--');
        if (drawnPairs.has(key)) return;
        drawnPairs.add(key);
        const target = MAP_NODE_MAP[targetId];
        if (!target) return;
        L.polyline([node.coords, target.coords], {
          color: '#64748b',
          weight: 3.5,
          opacity: 0.55,
          dashArray: node.type === 'mine' || target.type === 'mine' ? '6 6' : undefined,
        }).addTo(roadLinesLayerRef.current!);
      });
    });

    // Subtle coal seam geological zones (Mushan & Shidi coal belts)
    L.polygon(
      [
        [25.154, 121.692],
        [25.156, 121.736],
        [25.134, 121.730],
        [25.118, 121.675],
      ],
      {
        color: '#f59e0b',
        weight: 1.5,
        dashArray: '4 6',
        fillColor: '#f59e0b',
        fillOpacity: 0.06,
      }
    )
      .bindTooltip('木山層含煤地層帶（大武崙・大竿林・七堵西側）', { sticky: true })
      .addTo(roadLinesLayerRef.current!);

    L.polygon(
      [
        [25.146, 121.755],
        [25.144, 121.805],
        [25.068, 121.765],
        [25.095, 121.725],
      ],
      {
        color: '#ea580c',
        weight: 1.5,
        dashArray: '4 6',
        fillColor: '#ea580c',
        fillOpacity: 0.06,
      }
    )
      .bindTooltip('石底層含煤地層帶（八斗子・深澳坑・月眉山・暖暖）', { sticky: true })
      .addTo(roadLinesLayerRef.current!);

    leafletMapRef.current = map;

    return () => {
      map.remove();
      leafletMapRef.current = null;
    };
  }, []);

  // Switch map tile layer
  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map) return;
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    const cfg = TILE_LAYERS[layerMode];
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: 18,
    }).addTo(map);
  }, [layerMode]);

  // Render markers whenever state changes
  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    MAP_NODES.forEach((node) => {
      const isSelected = node.id === selectedNodeId;
      let html = '';

      if (node.type === 'hq') {
        html = `<div class="keelung-marker-wrap"><div class="hq-pin">🚉 基隆火車站·交易站</div></div>`;
      } else if (node.type === 'mine' && node.mineId) {
        const mine = MINE_MAP[node.mineId];
        const done = gameState.completedMineIds.includes(mine.id);
        const completedSteps = mine.steps.filter((s) => gameState.completedStepIds.includes(s.id)).length;
        const badge = done ? '✓' : `${completedSteps}/${mine.steps.length}`;
        const shortLabel = SHORT_MINE_LABELS[mine.id] || mine.name.slice(0, 7);
        html = `<div class="keelung-marker-wrap"><div class="mine-pin ${done ? 'completed' : ''} ${
          isSelected ? 'selected' : ''
        }">⛏️ ${shortLabel} <span style="opacity:0.9;font-size:10px;background:rgba(0,0,0,0.25);padding:1px 5px;border-radius:999px;">${badge}</span></div></div>`;
      } else {
        const hasUntalkedNpc = node.npcIds.some((id) => !gameState.talkedNpcIds.includes(id));
        const npcIcon = node.npcIds.length > 0 ? (hasUntalkedNpc ? '💬' : '🗣️') : '📍';
        const shortRoad = node.name.split('・')[0];
        html = `<div class="keelung-marker-wrap"><div class="road-pin ${
          hasUntalkedNpc ? 'has-untalked-npc' : ''
        }" style="${isSelected ? 'border-width:3px;transform:scale(1.1);' : ''}">${npcIcon} ${shortRoad}</div></div>`;
      }

      const icon = L.divIcon({
        html,
        className: '',
        iconSize: [0, 0],
      });

      const marker = L.marker(node.coords, {
        icon,
        zIndexOffset: node.type === 'mine' ? 300 : node.type === 'hq' ? 400 : 150,
      }).addTo(layer);

      if (node.npcIds.length > 0) {
        const npcLabels = node.npcIds
          .map((id) => NPC_MAP[id])
          .filter(Boolean)
          .map((npc) => `${npc.avatarEmoji} ${npc.name}`)
          .join('、');
        marker.bindTooltip(`💬 路途 NPC：${npcLabels}`, {
          direction: 'top',
          offset: [0, -28],
        });
      }

      marker.on('click', () => {
        sound.playClick();
        onSelectNode(node.id);
        leafletMapRef.current?.panTo(node.coords, { animate: true, duration: 0.5 });
      });
    });
  }, [
    gameState.completedMineIds,
    gameState.completedStepIds,
    gameState.talkedNpcIds,
    selectedNodeId,
    onSelectNode,
  ]);

  // Render Explorer position pin (high-visibility "📍 我在這裡" radar beacon + smooth glide during transit!)
  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map) return;

    const targetCoords = isTraveling && transitLivePos ? transitLivePos : currentNode.coords;
    const pinEmoji = isTraveling ? TRANSPORT_MAP[travelMode]?.icon || '🧭' : '🧭';
    const badgeLabel = isTraveling ? '移動中' : '📍 我在這裡';
    const icon = L.divIcon({
      html: `<div class="explorer-pin-wrap" title="${
        isTraveling ? '正在沿路線移動中' : `探險者目前位置：${currentNode.name}`
      }"><div class="explorer-here-badge">${badgeLabel}</div><div class="explorer-radar-ring"></div><div class="explorer-pin">${pinEmoji}</div></div>`,
      className: '',
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    });

    if (!explorerMarkerRef.current) {
      explorerMarkerRef.current = L.marker(targetCoords, {
        icon,
        zIndexOffset: 1200,
      }).addTo(map);
      explorerMarkerRef.current.on('click', () => {
        sound.playClick();
        leafletMapRef.current?.flyTo(currentNode.coords, 15, { duration: 0.6 });
      });
    } else {
      explorerMarkerRef.current.setLatLng(targetCoords);
      explorerMarkerRef.current.setIcon(icon);
      if (!isTraveling) {
        map.panTo(currentNode.coords, { animate: true, duration: 0.6 });
      }
    }
  }, [currentNode, isTraveling, transitLivePos, travelMode]);

  // Fit map bounds once when starting a trip so the entire curved road trajectory is clearly visible!
  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map || !isTraveling || travelRoadPoints.length < 2) return;
    try {
      const bounds = L.latLngBounds(travelRoadPoints);
      if (bounds.isValid()) {
        map.fitBounds(bounds, {
          paddingTopLeft: [60, 120],
          paddingBottomRight: [60, 140],
          maxZoom: 15,
          animate: true,
        });
      }
    } catch {
      // ignore invalid bounds
    }
  }, [isTraveling, travelRoadPoints]);

  // Render Glowing Live Traveled Trajectory behind the explorer during transit!
  useEffect(() => {
    const layer = travelTrailLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!isTraveling || travelRoadPoints.length < 2 || !transitLivePos) return;

    const ratio = Math.max(0, Math.min(1, transitProgressRatio));
    const sliceIdx = Math.max(1, Math.floor(ratio * (travelRoadPoints.length - 1)));
    const traveledPts: Array<[number, number]> = [
      ...travelRoadPoints.slice(0, sliceIdx + 1),
      transitLivePos,
    ];

    // Soft outer glow
    L.polyline(traveledPts, {
      color: '#fde047',
      weight: 12,
      opacity: 0.36,
      lineJoin: 'round',
      lineCap: 'round',
    }).addTo(layer);

    // Vivid traveled trajectory core
    L.polyline(traveledPts, {
      color: '#f59e0b',
      weight: 6,
      opacity: 0.98,
      lineJoin: 'round',
      lineCap: 'round',
    }).addTo(layer);

    // Origin & destination pulse markers
    L.circleMarker(travelRoadPoints[0], {
      radius: 7,
      color: '#ffffff',
      weight: 2.5,
      fillColor: '#16a34a',
      fillOpacity: 1,
    }).addTo(layer);

    L.circleMarker(travelRoadPoints[travelRoadPoints.length - 1], {
      radius: 8,
      color: '#ffffff',
      weight: 2.5,
      fillColor: '#dc2626',
      fillOpacity: 1,
    }).addTo(layer);
  }, [isTraveling, travelRoadPoints, transitLivePos, transitProgressRatio]);

  // Render Permanent Teleport Portals (purple glowing dashed connections!)
  useEffect(() => {
    const layer = portalLinesLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    gameState.permanentPortals.forEach((p) => {
      const fromNode = MAP_NODE_MAP[p.fromNodeId];
      const toNode = MAP_NODE_MAP[p.toNodeId];
      if (!fromNode || !toNode) return;

      L.polyline([fromNode.coords, toNode.coords], {
        color: '#a855f7',
        weight: 8,
        opacity: 0.28,
      }).addTo(layer);

      L.polyline([fromNode.coords, toNode.coords], {
        color: '#e879f9',
        weight: 3.5,
        dashArray: '8 8',
        opacity: 0.95,
      })
        .bindTooltip(`🌀 永久任意門：${fromNode.name} ↔ ${toNode.name}（免費傳送 $0・不可刪除）`, { sticky: true })
        .addTo(layer);
    });
  }, [gameState.permanentPortals]);

  // Render Google Maps Blue Navigation Route Polyline following REAL curved Keelung roads!
  useEffect(() => {
    const layer = navRouteLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (previewPath.length < 2) return;

    const waypoints = previewPath
      .map((id) => MAP_NODE_MAP[id]?.coords)
      .filter((c): c is [number, number] => Boolean(c));

    let cancelled = false;

    const drawRoute = (pts: Array<[number, number]>) => {
      if (cancelled || !navRouteLayerRef.current) return;
      navRouteLayerRef.current.clearLayers();
      L.polyline(pts, {
        color: '#ffffff',
        weight: 9,
        opacity: 0.92,
        lineJoin: 'round',
      }).addTo(navRouteLayerRef.current);

      L.polyline(pts, {
        color: isTraveling ? '#2563eb' : '#1a73e8',
        weight: isTraveling ? 5 : 5.5,
        opacity: isTraveling ? 0.68 : 0.96,
        lineJoin: 'round',
      }).addTo(navRouteLayerRef.current);
    };

    // When actively traveling, directly use the exact already-fetched curved roadPoints!
    if (isTraveling && travelRoadPoints.length >= 2) {
      drawRoute(travelRoadPoints);
      return;
    }

    // Draw instant placeholder then replace immediately with real curved Keelung road route!
    drawRoute(waypoints);
    fetchRealRoadRoute(waypoints, gameState.preferredTransport, gameState.googleMapsApiKey).then(
      (realRoute) => {
        if (!cancelled && realRoute.points.length >= 2) {
          drawRoute(realRoute.points);
        }
      }
    );

    return () => {
      cancelled = true;
    };
  }, [previewPath, isTraveling, travelRoadPoints, gameState.preferredTransport, gameState.googleMapsApiKey]);

  const handleRecenter = () => {
    sound.playClick();
    leafletMapRef.current?.flyTo(currentNode.coords, 14, { duration: 0.7 });
  };

  const handleZoom = (delta: number) => {
    sound.playClick();
    const map = leafletMapRef.current;
    if (map) map.setZoom(map.getZoom() + delta);
  };

  const handleFocusNode = (node: MapRoadNode) => {
    sound.playClick();
    onSelectNode(node.id);
    leafletMapRef.current?.flyTo(node.coords, 14, { duration: 0.65 });
  };

  const completedCount = gameState.completedMineIds.length;
  const totalMines = MINE_SITES.length;

  // Check if current location has NPCs to talk to right away
  const currentNpcs = currentNode.npcIds.map((id) => NPC_MAP[id]).filter(Boolean);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      {/* Leaflet Map Canvas */}
      <div
        ref={mapContainerRef}
        className={`map-layer-${layerMode}`}
        style={{ width: '100%', height: '100%' }}
      />

      {!isTraveling && (
        <>
          {/* TOP-LEFT: Google Maps Style Search Bar + Quick Filter Chips */}
      <div
        style={{
          position: 'absolute',
          top: 14,
          left: 14,
          zIndex: 1120,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          width: 'min(390px, calc(100vw - 28px))',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: '#ffffff',
            color: '#1f2937',
            borderRadius: 999,
            padding: '10px 16px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.22)',
            pointerEvents: 'auto',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: '#1a73e8',
              color: '#fff',
              fontSize: 14,
              flexShrink: 0,
            }}
          >
            ⛏️
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜尋基隆礦坑（大武崙、大竿林、八斗子...）"
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              fontSize: 14,
              color: '#111827',
              background: 'transparent',
            }}
          />
          {searchQuery ? (
            <button
              onClick={() => setSearchQuery('')}
              style={{ color: '#6b7280', display: 'flex' }}
              title="清除搜尋"
            >
              <X size={18} />
            </button>
          ) : (
            <Search size={18} color="#5f6368" />
          )}
        </div>

        {/* Google Maps Style Filter Pills */}
        <div
          style={{
            display: 'flex',
            gap: 6,
            flexWrap: 'wrap',
            pointerEvents: 'auto',
          }}
        >
          {(
            [
              { id: 'all', label: `全部礦點 (${totalMines})` },
              { id: 'todo', label: `待探險 (${totalMines - completedCount})` },
              { id: 'npc', label: '💬 NPC 提示點' },
              { id: 'west', label: '中山/安樂' },
              { id: 'east', label: '中正/信義' },
              { id: 'south', label: '仁愛/暖暖/七堵' },
            ] as { id: QuickFilter; label: string }[]
          ).map((chip) => {
            const active = quickFilter === chip.id;
            return (
              <button
                key={chip.id}
                onClick={() => {
                  sound.playClick();
                  setQuickFilter(chip.id);
                }}
                style={{
                  padding: '6px 12px',
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 700,
                  background: active ? '#1a73e8' : 'rgba(255,255,255,0.95)',
                  color: active ? '#ffffff' : '#374151',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.16)',
                  transition: 'all 0.15s',
                }}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Search Dropdown Results */}
        {(searchQuery.trim() !== '' || quickFilter !== 'all') && (!selectedNode || searchQuery.trim() !== '') && (
          <div
            style={{
              background: 'rgba(255,255,255,0.98)',
              color: '#111827',
              borderRadius: 16,
              boxShadow: '0 14px 36px rgba(0,0,0,0.32)',
              maxHeight: 280,
              overflowY: 'auto',
              pointerEvents: 'auto',
              padding: 6,
            }}
          >
            {filteredSearchNodes.length === 0 ? (
              <div style={{ padding: 14, fontSize: 13, color: '#6b7280', textAlign: 'center' }}>
                找不到相符的基隆地點
              </div>
            ) : (
              filteredSearchNodes.map((node) => {
                const mine = node.mineId ? MINE_MAP[node.mineId] : null;
                const done = mine && gameState.completedMineIds.includes(mine.id);
                return (
                  <button
                    key={node.id}
                    onClick={() => {
                      setSearchQuery('');
                      handleFocusNode(node);
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '9px 10px',
                      borderRadius: 10,
                      textAlign: 'left',
                      transition: 'background 0.12s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#f3f4f6')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <span style={{ fontSize: 18 }}>
                      {node.type === 'mine' ? (done ? '✅' : '⛏️') : node.type === 'hq' ? '🚉' : '💬'}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>{node.name}</div>
                      <div style={{ fontSize: 11, color: '#6b7280' }}>
                        {node.district}{' '}
                        {mine
                          ? `｜${mine.era}｜${mine.questTitle}`
                          : node.npcIds.length > 0
                          ? `｜💬 ${node.npcIds.map((id) => NPC_MAP[id]?.name).filter(Boolean).join('、')}`
                          : '｜沿途據點'}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* TOP-RIGHT: Unified Explorer Status (HP, Money, Equipment) + Progress + Tool Belt + Notebook + API Key + Sound */}
      <div
        style={{
          position: 'absolute',
          top: 14,
          right: 14,
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          flexWrap: 'wrap',
          justifyContent: 'flex-end',
          maxWidth: 'calc(100vw - 420px)',
        }}
      >
        <ExplorerStatusBar
          gameState={gameState}
          onOpenFoodShop={onOpenFoodShop}
          onOpenTradingPost={onOpenTradingPost}
          onOpenCrafting={onOpenCrafting}
        />

        <button
          onClick={() => {
            sound.playClick();
            onOpenCrafting();
          }}
          title="合成永久任意門、鍛造武器與特殊礦組合"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: 'linear-gradient(135deg, rgba(147, 51, 234, 0.94), rgba(194, 65, 12, 0.92))',
            border: '1.5px solid #e879f9',
            padding: '7px 13px',
            borderRadius: 999,
            boxShadow: '0 4px 16px rgba(168, 85, 247, 0.35)',
            fontSize: 12,
            fontWeight: 800,
            color: '#fff',
          }}
        >
          <Flame size={14} color="#fde047" />
          <span>合成／任意門 ({gameState.permanentPortals.length})</span>
        </button>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: 'rgba(15, 23, 42, 0.92)',
            border: '1px solid rgba(245, 158, 11, 0.45)',
            padding: '8px 14px',
            borderRadius: 999,
            boxShadow: '0 4px 16px rgba(0,0,0,0.28)',
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          <Sparkles size={15} color="#f59e0b" />
          <span>
            礦坑 <strong style={{ color: '#fbbf24' }}>{completedCount}</strong>/{totalMines}
          </span>
        </div>

        <button
          onClick={() => {
            sound.playClick();
            onOpenToolBelt();
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: 'rgba(15, 23, 42, 0.92)',
            border: '1px solid rgba(148,163,184,0.35)',
            padding: '8px 14px',
            borderRadius: 999,
            boxShadow: '0 4px 16px rgba(0,0,0,0.28)',
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          <Wrench size={15} color="#f59e0b" />
          <span>工具整備 ({gameState.equippedTools.length}/{gameState.maxToolSlots})</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            onOpenNotebook();
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: 'rgba(15, 23, 42, 0.92)',
            border: '1px solid rgba(59,130,246,0.45)',
            padding: '8px 14px',
            borderRadius: 999,
            boxShadow: '0 4px 16px rgba(0,0,0,0.28)',
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          <BookOpen size={15} color="#60a5fa" />
          <span>探險手札 ({gameState.unlockedClueIds.length})</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            onOpenApiKeyModal();
          }}
          title="Google Maps API Key 設定（可選）"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            background: gameState.googleMapsApiKey ? '#188038' : 'rgba(255,255,255,0.95)',
            color: gameState.googleMapsApiKey ? '#fff' : '#374151',
            padding: '8px 12px',
            borderRadius: 999,
            boxShadow: '0 4px 14px rgba(0,0,0,0.22)',
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          <KeyRound size={14} />
          <span className="desktop-only">{gameState.googleMapsApiKey ? 'Google Key 已設定' : '模擬模式 / API設定'}</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            onOpenAudioManager();
          }}
          title="場域背景音樂與 YouTube 媒體庫設定"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            background: 'rgba(88, 28, 135, 0.92)',
            border: '1px solid rgba(192, 132, 252, 0.55)',
            color: '#f3e8ff',
            padding: '8px 12px',
            borderRadius: 999,
            boxShadow: '0 4px 14px rgba(0,0,0,0.25)',
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          <Music size={14} color="#e879f9" />
          <span className="desktop-only">音樂庫</span>
        </button>

        <button
          onClick={onToggleSound}
          title={gameState.soundEnabled ? '關閉音效' : '開啟音效'}
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: 'rgba(15, 23, 42, 0.92)',
            border: '1px solid rgba(148,163,184,0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(0,0,0,0.25)',
          }}
        >
          {gameState.soundEnabled ? <Volume2 size={16} color="#fbbf24" /> : <VolumeX size={16} color="#94a3b8" />}
        </button>
      </div>

      {/* LEFT GOOGLE MAPS PLACE DETAILS DRAWER */}
      {selectedNode && (
        <div
          style={{
            position: 'absolute',
            top: 142,
            left: 14,
            bottom: 88,
            width: 'min(370px, calc(100vw - 28px))',
            zIndex: 1001,
            background: '#ffffff',
            color: '#1f2937',
            borderRadius: 18,
            boxShadow: '0 12px 36px rgba(0,0,0,0.32)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {/* Banner Preview */}
          <div style={{ position: 'relative', height: 145, flexShrink: 0, background: '#0f172a' }}>
            <img
              src={
                STREET_VIEW_MAP[selectedNode.streetViewSceneId]?.imageUrl ||
                './scenes/landmarks/keelung_station.jpg'
              }
              alt={selectedNode.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to top, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.12) 60%)',
              }}
            />
            <button
              onClick={() => onSelectNode(null)}
              style={{
                position: 'absolute',
                top: 10,
                right: 10,
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: 'rgba(0,0,0,0.62)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={16} />
            </button>
            <div style={{ position: 'absolute', bottom: 10, left: 14, right: 14, color: '#fff' }}>
              <div style={{ display: 'flex', gap: 6, marginBottom: 4, flexWrap: 'wrap' }}>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: 999,
                    background: '#1a73e8',
                  }}
                >
                  基隆市・{selectedNode.district}
                </span>
                {selectedMine && (
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 999,
                      background: gameState.completedMineIds.includes(selectedMine.id) ? '#16a34a' : '#d97706',
                    }}
                  >
                    {gameState.completedMineIds.includes(selectedMine.id) ? '✓ 任務已完成' : `${selectedMine.era}・${selectedMine.coalSeam}`}
                  </span>
                )}
              </div>
              <div style={{ fontSize: 17, fontWeight: 900, lineHeight: 1.25 }}>{selectedNode.name}</div>
            </div>
          </div>

          {/* Drawer Body */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontSize: 12, color: '#6b7280', display: 'flex', alignItems: 'center', gap: 6 }}>
              <MapPin size={14} color="#ea4335" />
              <span style={{ fontFamily: 'var(--font-mono)' }}>
                {selectedNode.coords[0].toFixed(4)}°N, {selectedNode.coords[1].toFixed(4)}°E
              </span>
              {previewPath.length > 1 && (
                <span style={{ marginLeft: 'auto', color: '#1a73e8', fontWeight: 700 }}>
                  途經 {previewPath.length - 1} 個路段
                </span>
              )}
            </div>

            {selectedMine ? (
              <>
                <div
                  style={{
                    background: '#fff7ed',
                    border: '1px solid #fed7aa',
                    borderRadius: 12,
                    padding: 12,
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 800, color: '#c2410c', marginBottom: 4 }}>
                    ⛏️ 礦坑任務：{selectedMine.questTitle}
                  </div>
                  <p style={{ fontSize: 13, color: '#431407', lineHeight: 1.55 }}>{selectedMine.questBrief}</p>
                </div>

                {/* Recommended Tools */}
                <div>
                  <div style={{ fontSize: 12, fontWeight: 800, color: '#374151', marginBottom: 6 }}>
                    建議攜帶工具（綠色＝已裝備）
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {selectedMine.recommendedTools.map((tId) => {
                      const tool = TOOL_MAP[tId];
                      const equipped = gameState.equippedTools.includes(tId);
                      return (
                        <span
                          key={tId}
                          style={{
                            fontSize: 12,
                            fontWeight: 700,
                            padding: '4px 10px',
                            borderRadius: 999,
                            background: equipped ? '#dcfce7' : '#fee2e2',
                            color: equipped ? '#166534' : '#991b1b',
                            border: `1px solid ${equipped ? '#86efac' : '#fca5a5'}`,
                          }}
                        >
                          {tool.icon} {tool.shortName} {equipped ? '✓' : '未攜帶'}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Related Hint NPCs for this mine */}
                {(() => {
                  const mineNpcs = NPCS.filter(
                    (n) => n.relatedMineId === selectedMine.id && n.id !== 'npc_hq_curator'
                  );
                  if (mineNpcs.length === 0) return null;
                  return (
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 800, color: '#1d4ed8', marginBottom: 6 }}>
                        💬 本礦坑相關提示 NPC（點擊定位找人）
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {mineNpcs.map((npc) => {
                          const npcNode = MAP_NODE_MAP[npc.locationNodeId];
                          const talked = gameState.talkedNpcIds.includes(npc.id);
                          const isHere = gameState.currentNodeId === npc.locationNodeId;
                          return (
                            <div
                              key={npc.id}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                                padding: '8px 10px',
                                borderRadius: 10,
                                background: talked ? '#f0fdf4' : '#eff6ff',
                                border: `1px solid ${talked ? '#bbf7d0' : '#bfdbfe'}`,
                              }}
                            >
                              <span style={{ fontSize: 20 }}>{npc.avatarEmoji}</span>
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontSize: 12, fontWeight: 800, color: '#0f172a' }}>
                                  {npc.name} {talked ? '✓' : ''}
                                </div>
                                <div style={{ fontSize: 11, color: '#64748b' }}>
                                  位置：{npcNode?.name || npc.locationNodeId}
                                </div>
                              </div>
                              {isHere ? (
                                <button
                                  onClick={() => onTalkToNpc(npc.id)}
                                  style={{
                                    padding: '5px 10px',
                                    borderRadius: 999,
                                    background: '#1a73e8',
                                    color: '#fff',
                                    fontSize: 11,
                                    fontWeight: 700,
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  立即對話
                                </button>
                              ) : (
                                npcNode && (
                                  <button
                                    onClick={() => handleFocusNode(npcNode)}
                                    style={{
                                      padding: '5px 10px',
                                      borderRadius: 999,
                                      background: '#fff',
                                      border: '1px solid #3b82f6',
                                      color: '#1d4ed8',
                                      fontSize: 11,
                                      fontWeight: 700,
                                      whiteSpace: 'nowrap',
                                    }}
                                  >
                                    定位找人
                                  </button>
                                )
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                {/* Mission Checklist */}
                <div>
                  <div style={{ fontSize: 12, fontWeight: 800, color: '#374151', marginBottom: 6 }}>
                    任務步驟進度
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {selectedMine.steps.map((step, i) => {
                      const done = gameState.completedStepIds.includes(step.id);
                      return (
                        <div
                          key={step.id}
                          style={{
                            display: 'flex',
                            gap: 8,
                            alignItems: 'flex-start',
                            fontSize: 12,
                            padding: '7px 10px',
                            borderRadius: 10,
                            background: done ? '#f0fdf4' : '#f8fafc',
                            border: `1px solid ${done ? '#bbf7d0' : '#e2e8f0'}`,
                          }}
                        >
                          <span>{done ? '✅' : `${i + 1}.`}</span>
                          <div>
                            <div style={{ fontWeight: 700, color: done ? '#166534' : '#0f172a' }}>{step.title}</div>
                            <div style={{ color: '#64748b', marginTop: 2 }}>{step.description}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Historical Archive */}
                <div style={{ fontSize: 12, color: '#475569', lineHeight: 1.6, background: '#f8fafc', padding: 10, borderRadius: 10 }}>
                  <strong style={{ color: '#0f172a' }}>📜 歷史考據（{selectedMine.activeYears}）：</strong>
                  {selectedMine.historicalArchive}
                </div>
              </>
            ) : (
              <>
                <p style={{ fontSize: 13, color: '#374151', lineHeight: 1.6 }}>{selectedNode.description}</p>
                {selectedNode.npcIds.length > 0 && (
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 800, color: '#1d4ed8', marginBottom: 8 }}>
                      💬 此處可遇見的基隆在地 NPC
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {selectedNode.npcIds.map((npcId) => {
                        const npc = NPC_MAP[npcId];
                        if (!npc) return null;
                        const talked = gameState.talkedNpcIds.includes(npc.id);
                        const canTalkHere = selectedNode.id === gameState.currentNodeId;
                        return (
                          <div
                            key={npc.id}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 10,
                              padding: 10,
                              borderRadius: 12,
                              background: '#eff6ff',
                              border: '1px solid #bfdbfe',
                            }}
                          >
                            <span style={{ fontSize: 26 }}>{npc.avatarEmoji}</span>
                            <div style={{ flex: 1 }}>
                              <div style={{ fontSize: 13, fontWeight: 800, color: '#1e3a8a' }}>
                                {npc.name} {talked ? '✓' : ''}
                              </div>
                              <div style={{ fontSize: 11, color: '#3b82f6' }}>{npc.role}</div>
                            </div>
                            {canTalkHere ? (
                              <button
                                onClick={() => onTalkToNpc(npc.id)}
                                style={{
                                  padding: '6px 12px',
                                  borderRadius: 999,
                                  background: '#1a73e8',
                                  color: '#fff',
                                  fontSize: 12,
                                  fontWeight: 700,
                                }}
                              >
                                對話打聽
                              </button>
                            ) : (
                              <span style={{ fontSize: 11, color: '#64748b' }}>抵達後可對話</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Drawer Action Footer: Google Maps Transport Selector or Mine / Station Actions */}
          <div
            style={{
              padding: 12,
              borderTop: '1px solid #e5e7eb',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              background: '#f9fafb',
            }}
          >
            {selectedNode.id !== gameState.currentNodeId ? (
              (() => {
                const segments = Math.max(1, previewPath.length - 1);
                const routeCoords = previewPath
                  .map((id) => MAP_NODE_MAP[id]?.coords)
                  .filter((c): c is [number, number] => Boolean(c));
                const selectedMode = gameState.preferredTransport;
                const selectedMetrics = calculateRouteTimeMetrics(routeCoords, selectedMode);
                const currentFare = calculateTransportFare(selectedMode, segments);
                const canAffordSelected = gameState.money >= currentFare;
                const modeDef = TRANSPORT_MAP[selectedMode];
                const hasDirectPortal = gameState.permanentPortals.some(
                  (p) =>
                    (p.fromNodeId === gameState.currentNodeId && p.toNodeId === selectedNode.id) ||
                    (p.toNodeId === gameState.currentNodeId && p.fromNodeId === selectedNode.id)
                );

                return (
                  <>
                    {hasDirectPortal && (
                      <button
                        disabled={isTraveling}
                        onClick={() => {
                          sound.playPortalWarp();
                          onUsePortal(selectedNode.id);
                        }}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 6,
                          padding: '11px 14px',
                          borderRadius: 999,
                          background: 'linear-gradient(135deg, #a855f7, #7c3aed)',
                          color: '#fff',
                          fontSize: 13,
                          fontWeight: 900,
                          boxShadow: '0 6px 18px rgba(168, 85, 247, 0.42)',
                        }}
                      >
                        <span>🌀 穿越永久任意門免費瞬移！（NT$ 0・0 秒）</span>
                      </button>
                    )}

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 11,
                        color: '#475569',
                        fontWeight: 700,
                        padding: '0 2px',
                      }}
                    >
                      <span>預估路程：{selectedMetrics.totalDistanceKm.toFixed(1)} 公里</span>
                      <span style={{ color: '#1a73e8' }}>10 分鐘路程 ＝ 10 秒實景</span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                      {TRANSPORT_MODES.map((m) => {
                        const fare = calculateTransportFare(m.id, segments);
                        const metrics = calculateRouteTimeMetrics(routeCoords, m.id);
                        const affordable = gameState.money >= fare;
                        const active = selectedMode === m.id;
                        return (
                          <button
                            key={m.id}
                            onClick={() => {
                              sound.playClick();
                              onSelectTransport(m.id);
                            }}
                            style={{
                              padding: '7px 5px',
                              borderRadius: 10,
                              background: active ? '#e8f0fe' : '#ffffff',
                              border: active
                                ? `2px solid ${m.accentColor}`
                                : '1px solid #d1d5db',
                              opacity: affordable ? 1 : 0.55,
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              gap: 2,
                            }}
                          >
                            <span style={{ fontSize: 16 }}>{m.icon}</span>
                            <span style={{ fontSize: 11, fontWeight: 800, color: '#111827' }}>
                              {m.shortName}
                            </span>
                            <span style={{ fontSize: 10, color: '#2563eb', fontWeight: 700 }}>
                              約 {metrics.realMinutes} 分 ({metrics.gameSeconds}秒)
                            </span>
                            <span
                              style={{
                                fontSize: 10,
                                fontWeight: 800,
                                fontFamily: 'var(--font-mono)',
                                color: fare === 0 ? '#15803d' : affordable ? '#b45309' : '#dc2626',
                              }}
                            >
                              {fare === 0 ? '免費 $0' : affordable ? `NT$ ${fare}` : `$${fare} 不足`}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Street View vs Map-Only Trajectory Toggle before departing */}
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 6,
                        padding: 4,
                        borderRadius: 10,
                        background: '#e2e8f0',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          onToggleTransitStreetView(true);
                        }}
                        style={{
                          padding: '6px 8px',
                          borderRadius: 8,
                          background: showTransitStreetView ? '#0f172a' : 'transparent',
                          color: showTransitStreetView ? '#fde047' : '#475569',
                          fontSize: 11,
                          fontWeight: 800,
                          boxShadow: showTransitStreetView ? '0 2px 6px rgba(0,0,0,0.2)' : 'none',
                        }}
                      >
                        👁️ 開啟實景街道
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          onToggleTransitStreetView(false);
                        }}
                        style={{
                          padding: '6px 8px',
                          borderRadius: 8,
                          background: !showTransitStreetView ? '#1a73e8' : 'transparent',
                          color: !showTransitStreetView ? '#ffffff' : '#475569',
                          fontSize: 11,
                          fontWeight: 800,
                          boxShadow: !showTransitStreetView ? '0 2px 6px rgba(26,115,232,0.35)' : 'none',
                        }}
                      >
                        🗺️ 僅顯示地圖軌跡
                      </button>
                    </div>

                    <button
                      disabled={isTraveling || !canAffordSelected}
                      onClick={() => onNavigateToNode(selectedNode.id, selectedMode)}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        padding: '11px 14px',
                        borderRadius: 999,
                        background:
                          isTraveling || !canAffordSelected ? '#94a3b8' : '#1a73e8',
                        color: '#fff',
                        fontSize: 13,
                        fontWeight: 800,
                        cursor: isTraveling || !canAffordSelected ? 'not-allowed' : 'pointer',
                      }}
                    >
                      <Navigation size={15} />
                      <span>
                        {isTraveling
                          ? '移動中...'
                          : !canAffordSelected
                          ? '旅費不足（改選免費步行或回火車站賣煤）'
                          : `${modeDef.icon} ${modeDef.shortName}出發（${selectedMetrics.gameSeconds}秒${
                              showTransitStreetView ? '實景' : '地圖軌跡'
                            }・${currentFare === 0 ? '免費' : `-NT$ ${currentFare}`}）`}
                      </span>
                    </button>
                  </>
                );
              })()
            ) : selectedMine ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                <button
                  onClick={() => onEnterStreetView(selectedNode.streetViewSceneId, selectedNode.id)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    padding: '10px 14px',
                    borderRadius: 999,
                    background: 'linear-gradient(135deg, #f59e0b, #ea580c)',
                    color: '#fff',
                    fontSize: 13,
                    fontWeight: 800,
                    boxShadow: '0 4px 14px rgba(234, 88, 12, 0.3)',
                  }}
                >
                  <Eye size={16} />
                  <span>進入 360° 實景執行礦坑任務</span>
                </button>
                <button
                  onClick={() => {
                    sound.playClick();
                    onEnter3DMine(selectedMine.id);
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    padding: '10px 14px',
                    borderRadius: 999,
                    background: 'linear-gradient(135deg, #1e293b, #0f172a)',
                    border: '1.5px solid #f59e0b',
                    color: '#fde68a',
                    fontSize: 13,
                    fontWeight: 900,
                  }}
                >
                  <Pickaxe size={15} />
                  <span>深入 3D 礦坑挖礦（煤＋折光界石等特殊礦）</span>
                </button>
                <button
                  onClick={() => {
                    sound.playSwordSlash(false);
                    onEncounterMonster(getMonsterForDistrict(selectedMine.district, true));
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    padding: '9px 14px',
                    borderRadius: 999,
                    background: 'linear-gradient(135deg, #dc2626, #991b1b)',
                    color: '#fff',
                    fontSize: 12,
                    fontWeight: 800,
                  }}
                >
                  <Sword size={14} />
                  <span>
                    挑戰【{selectedMine.district}】場域怪物（裝備：{WEAPON_MAP[gameState.equippedWeapon].icon}{' '}
                    {WEAPON_MAP[gameState.equippedWeapon].name}）
                  </span>
                </button>
              </div>
            ) : selectedNode.type === 'hq' ? (
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={() => {
                    sound.playClick();
                    onOpenTradingPost();
                  }}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    padding: '11px 12px',
                    borderRadius: 999,
                    background: 'linear-gradient(135deg, #16a34a, #15803d)',
                    color: '#fff',
                    fontSize: 13,
                    fontWeight: 900,
                  }}
                >
                  <Coins size={15} />
                  <span>黑金交易站換錢</span>
                </button>
                <button
                  onClick={() => onEnterStreetView(selectedNode.streetViewSceneId, selectedNode.id)}
                  style={{
                    padding: '11px 14px',
                    borderRadius: 999,
                    background: '#fbbc04',
                    color: '#111827',
                    fontSize: 13,
                    fontWeight: 800,
                  }}
                >
                  街景
                </button>
              </div>
            ) : (
              <button
                onClick={() => onEnterStreetView(selectedNode.streetViewSceneId, selectedNode.id)}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  padding: '11px 14px',
                  borderRadius: 999,
                  background: 'linear-gradient(135deg, #f59e0b, #ea580c)',
                  color: '#fff',
                  fontSize: 14,
                  fontWeight: 800,
                }}
              >
                <Eye size={16} />
                <span>開啟此處 360° 街景實景</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* BOTTOM-LEFT: Current Location Status Bar + Nearby NPC Quick Talk */}
      <div
        style={{
          position: 'absolute',
          bottom: 16,
          left: 14,
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          flexWrap: 'wrap',
          maxWidth: 'calc(100vw - 180px)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: 'rgba(15, 23, 42, 0.94)',
            border: '1px solid rgba(148,163,184,0.32)',
            borderRadius: 14,
            padding: '10px 14px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.36)',
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'rgba(26, 115, 232, 0.2)',
              border: '1px solid #3b82f6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 18,
            }}
          >
            {currentNode.type === 'mine' ? '⛏️' : currentNode.type === 'hq' ? '🚉' : '📍'}
          </div>
          <div>
            <div style={{ fontSize: 11, color: '#94a3b8' }}>目前探險者位置（{currentNode.district}）</div>
            <div style={{ fontSize: 14, fontWeight: 800, color: '#fff' }}>{currentNode.name}</div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onSelectNode(currentNode.id);
              leafletMapRef.current?.flyTo(currentNode.coords, 15, { duration: 0.65 });
            }}
            title="將地圖鏡頭立刻移到你現在所在的位置"
            style={{
              padding: '6px 11px',
              borderRadius: 999,
              background: 'linear-gradient(135deg, #ef4444, #dc2626)',
              border: '1px solid #fef08a',
              color: '#fff',
              fontSize: 11,
              fontWeight: 900,
              whiteSpace: 'nowrap',
            }}
          >
            🎯 定位到我
          </button>

          {currentNode.type === 'mine' && currentNode.mineId && (
            <div style={{ display: 'flex', gap: 6, marginLeft: 6 }}>
              <button
                onClick={() => onEnterStreetView(currentNode.streetViewSceneId, currentNode.id)}
                style={{
                  padding: '7px 12px',
                  borderRadius: 999,
                  background: 'linear-gradient(135deg, #f59e0b, #ea580c)',
                  color: '#fff',
                  fontSize: 12,
                  fontWeight: 800,
                }}
              >
                360° 實景
              </button>
              <button
                onClick={() => {
                  sound.playClick();
                  onEnter3DMine(currentNode.mineId!);
                }}
                style={{
                  padding: '7px 12px',
                  borderRadius: 999,
                  background: '#1e293b',
                  border: '1.5px solid #fbbf24',
                  color: '#fde68a',
                  fontSize: 12,
                  fontWeight: 800,
                }}
              >
                ⛏️ 3D 挖礦
              </button>
            </div>
          )}

          {currentNode.type === 'hq' && (
            <button
              onClick={() => {
                sound.playClick();
                onOpenTradingPost();
              }}
              style={{
                marginLeft: 6,
                padding: '7px 13px',
                borderRadius: 999,
                background: 'linear-gradient(135deg, #16a34a, #15803d)',
                color: '#fff',
                fontSize: 12,
                fontWeight: 800,
              }}
            >
              💰 煤礦交易站
            </button>
          )}
        </div>

        {/* Instant Free Portal Warp Buttons for Permanent Portals linked to Current Location */}
        {gameState.permanentPortals
          .filter((p) => p.fromNodeId === gameState.currentNodeId || p.toNodeId === gameState.currentNodeId)
          .map((p) => {
            const targetId = p.fromNodeId === gameState.currentNodeId ? p.toNodeId : p.fromNodeId;
            const targetNode = MAP_NODE_MAP[targetId];
            if (!targetNode) return null;
            return (
              <button
                key={p.id}
                disabled={isTraveling}
                onClick={() => {
                  sound.playPortalWarp();
                  onUsePortal(targetId);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '9px 14px',
                  borderRadius: 14,
                  background: 'linear-gradient(135deg, #a855f7, #7c3aed)',
                  border: '1.5px solid #e9d5ff',
                  color: '#fff',
                  boxShadow: '0 6px 20px rgba(168, 85, 247, 0.45)',
                  fontSize: 12,
                  fontWeight: 900,
                }}
              >
                <span>🌀 任意門 → {targetNode.name.split('・')[0]}（免費瞬移）</span>
              </button>
            );
          })}

        {/* Instant Talk Buttons for NPCs standing at current location */}
        {currentNpcs.map((npc) => {
          const talked = gameState.talkedNpcIds.includes(npc.id);
          return (
            <button
              key={npc.id}
              onClick={() => onTalkToNpc(npc.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '9px 14px',
                borderRadius: 14,
                background: talked ? 'rgba(30, 41, 59, 0.94)' : 'linear-gradient(135deg, #2563eb, #4f46e5)',
                border: `1.5px solid ${talked ? 'rgba(148,163,184,0.4)' : '#fde047'}`,
                color: '#fff',
                boxShadow: '0 6px 20px rgba(37, 99, 235, 0.42)',
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              <span style={{ fontSize: 18 }}>{npc.avatarEmoji}</span>
              <span>
                {talked ? `再問 ${npc.name.split(' ')[1] || npc.name}` : `💬 與 ${npc.name} 對話拿提示！`}
              </span>
            </button>
          );
        })}
      </div>

      {/* BOTTOM-RIGHT: Google Maps Controls + Yellow Pegman Street View Button + Layer Switcher */}
      <div
        style={{
          position: 'absolute',
          bottom: 18,
          right: 14,
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 10,
        }}
      >
        {/* Layer Switcher Menu */}
        {showLayerMenu && (
          <div
            style={{
              background: '#ffffff',
              color: '#111827',
              borderRadius: 14,
              padding: 8,
              boxShadow: '0 8px 28px rgba(0,0,0,0.28)',
              display: 'flex',
              gap: 6,
            }}
          >
            {(['standard', 'satellite', 'historical'] as MapLayerMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => {
                  sound.playClick();
                  setLayerMode(mode);
                  setShowLayerMenu(false);
                }}
                style={{
                  padding: '8px 12px',
                  borderRadius: 10,
                  fontSize: 12,
                  fontWeight: 700,
                  background: layerMode === mode ? '#e8f0fe' : '#f3f4f6',
                  color: layerMode === mode ? '#1a73e8' : '#374151',
                  border: layerMode === mode ? '2px solid #1a73e8' : '2px solid transparent',
                }}
              >
                {TILE_LAYERS[mode].label}
              </button>
            ))}
          </div>
        )}

        {/* Yellow Pegman Button (Signature Google Street View trigger) */}
        <button
          onClick={() => {
            sound.playClick();
            onEnterStreetView(currentNode.streetViewSceneId, currentNode.id);
          }}
          title="開啟目前位置的 Google 模擬實景街景"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 15px',
            borderRadius: 999,
            background: '#fbbc04',
            color: '#1f2937',
            fontWeight: 900,
            fontSize: 13,
            boxShadow: '0 6px 20px rgba(0,0,0,0.34)',
            border: '2px solid #ffffff',
          }}
        >
          <span style={{ fontSize: 18 }}>🧍</span>
          <span>進入街景實景</span>
        </button>

        {/* Map Zoom + Recenter + Layers Cluster */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
          <button
            onClick={() => setShowLayerMenu((v) => !v)}
            title="切換地圖圖層"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '9px 12px',
              borderRadius: 10,
              background: '#ffffff',
              color: '#374151',
              fontSize: 12,
              fontWeight: 700,
              boxShadow: '0 2px 10px rgba(0,0,0,0.22)',
            }}
          >
            <Layers size={16} color="#1a73e8" />
            <span>{TILE_LAYERS[layerMode].label}</span>
          </button>

          <button
            onClick={handleRecenter}
            title="回到探險者位置"
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: '#ffffff',
              color: '#1a73e8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 10px rgba(0,0,0,0.22)',
            }}
          >
            <LocateFixed size={18} />
          </button>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              background: '#ffffff',
              borderRadius: 10,
              overflow: 'hidden',
              boxShadow: '0 2px 10px rgba(0,0,0,0.22)',
            }}
          >
            <button
              onClick={() => handleZoom(1)}
              style={{
                width: 36,
                height: 34,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#374151',
                borderBottom: '1px solid #e5e7eb',
              }}
            >
              <Plus size={16} />
            </button>
            <button
              onClick={() => handleZoom(-1)}
              style={{
                width: 36,
                height: 34,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#374151',
              }}
            >
              <Minus size={16} />
            </button>
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
};

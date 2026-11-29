import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Compass,
  Map as MapIcon,
  Pickaxe,
  Radio,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { MINE_MAP, MINE_SITES } from '../data/mines';
import { MAP_NODES, NPC_MAP } from '../data/routesAndNpcs';
import { STREET_VIEW_MAP } from '../data/streetViews';
import { TOOL_MAP } from '../data/tools';
import { GameSaveState, MissionStep, SceneHotspot, ToolId } from '../types/game';
import { sound } from '../utils/sound';
import { ExplorerStatusBar } from './ExplorerStatusBar';
import { RealGoogleStreetView } from './RealGoogleStreetView';

interface StreetViewModalProps {
  sceneId: string;
  gameState: GameSaveState;
  onCloseToMap: () => void;
  onChangeScene: (nextSceneId: string) => void;
  onSelectActiveTool: (toolId: ToolId) => void;
  onCompleteStep: (mineId: string, stepId: string) => void;
  onEnter3DMine: (mineId: string) => void;
  onTalkToNpc: (npcId: string) => void;
  onOpenToolBelt: () => void;
  onOpenNotebook: () => void;
  onOpenFoodShop: () => void;
  onOpenTradingPost: () => void;
  onOpenCrafting: () => void;
}

function normalizeBearing(deg: number): number {
  return ((Math.round(deg) % 360) + 360) % 360;
}

function bearingDiff(a: number, b: number): number {
  const diff = Math.abs(normalizeBearing(a) - normalizeBearing(b));
  return Math.min(diff, 360 - diff);
}

function getCardinalLabel(deg: number): string {
  const dirs = ['北 N', '東北 NE', '東 E', '東南 SE', '南 S', '西南 SW', '西 W', '西北 NW'];
  return dirs[Math.round(normalizeBearing(deg) / 45) % 8];
}

export const StreetViewModal: React.FC<StreetViewModalProps> = ({
  sceneId,
  gameState,
  onCloseToMap,
  onChangeScene,
  onSelectActiveTool,
  onCompleteStep,
  onEnter3DMine,
  onTalkToNpc,
  onOpenToolBelt,
  onOpenNotebook,
  onOpenFoodShop,
  onOpenTradingPost,
  onOpenCrafting,
}) => {
  const scene = STREET_VIEW_MAP[sceneId];
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Panning state: panRatio in [0, 1] maps across 360 degrees
  const [panRatio, setPanRatio] = useState(0.5);
  const [isDragging, setIsDragging] = useState(false);
  const [realGsvHeading, setRealGsvHeading] = useState<number | null>(null);
  const [realGsvStatus, setRealGsvStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  // Road scenes default to real Google Street View; historic mine relic scenes default to the dedicated mine/relic photo (e.g. Qingguo Well & stele)!
  const isRoadScene = sceneId.startsWith('sv_road_');
  const [preferRealGsv, setPreferRealGsv] = useState(isRoadScene);
  const dragStartX = useRef(0);
  const dragStartPan = useRef(0.5);

  // Cursor position for Headlamp / UV Lens effects
  const [cursorPos, setCursorPos] = useState({ x: 50, y: 50 }); // percent of viewport

  // Feedback toast, camera flash, scanning, inspect modal, quiz modal
  const [feedback, setFeedback] = useState<{ text: string; tone: 'info' | 'warn' | 'success' } | null>(null);
  const [flashActive, setFlashActive] = useState(false);
  const [scanningText, setScanningText] = useState<string | null>(null);
  const [activeQuiz, setActiveQuiz] = useState<{
    mineId: string;
    step: MissionStep;
    wrongAttempt: boolean;
  } | null>(null);

  // Reset pan & default view mode when entering a new scene
  useEffect(() => {
    if (!scene) return;
    setPanRatio(((scene.initialYaw % 360) + 360) % 360 / 360);
    setPreferRealGsv(sceneId.startsWith('sv_road_'));
    setRealGsvStatus('loading');
    setFeedback(null);
    setActiveQuiz(null);
  }, [sceneId, scene]);

  // Keyboard shortcuts: Left/Right pan, 1-6 switch equipped tools
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        setPanRatio((p) => Math.max(0.05, p - 0.04));
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        setPanRatio((p) => Math.min(0.95, p + 0.04));
      } else if (e.key >= '1' && e.key <= '6') {
        const idx = Number(e.key) - 1;
        const tool = gameState.equippedTools[idx];
        if (tool) {
          sound.playClick();
          onSelectActiveTool(tool);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState.equippedTools, onSelectActiveTool]);

  // Find which mine (if any) this scene belongs to
  const relatedMine = useMemo(() => {
    return (
      MINE_SITES.find(
        (m) => m.entrySceneId === sceneId || m.steps.some((s) => s.sceneId === sceneId)
      ) || null
    );
  }, [sceneId]);

  if (!scene) return null;

  const hasApiKey = Boolean(gameState.googleMapsApiKey.trim());
  const showingRealGsv = hasApiKey && preferRealGsv && !scene.isDark && realGsvStatus !== 'unavailable';
  const currentBearing =
    showingRealGsv && realGsvHeading !== null ? realGsvHeading : normalizeBearing(panRatio * 360);
  const activeTool = gameState.activeTool;
  const isHeadlampOn = activeTool === 'headlamp';
  const isUvOn = activeTool === 'uv_camera';
  const isCompassOn = activeTool === 'compass';
  const isGasOn = activeTool === 'gas_detector';

  // Check if any step in this scene needs compass bearing
  const compassStep = relatedMine?.steps.find(
    (s) => s.sceneId === sceneId && s.targetBearing !== undefined && !gameState.completedStepIds.includes(s.id)
  );
  const isCompassLocked =
    isCompassOn &&
    compassStep?.targetBearing !== undefined &&
    bearingDiff(currentBearing, compassStep.targetBearing) <= 26;

  const showFeedback = (text: string, tone: 'info' | 'warn' | 'success' = 'info') => {
    setFeedback({ text, tone });
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    // Ignore clicks on buttons/hotspots
    if ((e.target as HTMLElement).closest('button')) return;
    setIsDragging(true);
    dragStartX.current = e.clientX;
    dragStartPan.current = panRatio;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setCursorPos({
        x: ((e.clientX - rect.left) / rect.width) * 100,
        y: ((e.clientY - rect.top) / rect.height) * 100,
      });
    }
    if (!isDragging) return;
    const dx = e.clientX - dragStartX.current;
    const next = Math.max(0.02, Math.min(0.98, dragStartPan.current - dx / 900));
    setPanRatio(next);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const handleHotspotClick = (hs: SceneHotspot) => {
    if (hs.kind === 'npc' && hs.npcId) {
      sound.playClick();
      onTalkToNpc(hs.npcId);
      return;
    }

    if (hs.kind === 'inspect') {
      sound.playClick();
      showFeedback(hs.inspectText || '仔細檢視現場痕跡…', 'info');
      return;
    }

    if (hs.kind === 'mission' && hs.missionStepId && relatedMine) {
      const step = relatedMine.steps.find((s) => s.id === hs.missionStepId);
      if (!step) return;

      if (gameState.completedStepIds.includes(step.id)) {
        sound.playClick();
        showFeedback(`✅「${step.title}」已完成勘察紀錄！`, 'success');
        return;
      }

      const requiredToolDef = TOOL_MAP[step.requiredTool];

      // Check if player even equipped this tool
      if (!gameState.equippedTools.includes(step.requiredTool)) {
        sound.playClick();
        showFeedback(
          `此處需要使用【${requiredToolDef.icon} ${requiredToolDef.name}】！你目前未攜帶，可點右下角「更換裝備」立即切換。`,
          'warn'
        );
        return;
      }

      // Check if player selected it as active tool
      if (activeTool !== step.requiredTool) {
        sound.playClick();
        onSelectActiveTool(step.requiredTool);
        showFeedback(
          `已為你切換為【${requiredToolDef.icon} ${requiredToolDef.name}】，請再次點擊目標執行任務！`,
          'info'
        );
        return;
      }

      // Compass bearing check
      if (step.targetBearing !== undefined && bearingDiff(currentBearing, step.targetBearing) > 28) {
        sound.playToolSound('compass');
        showFeedback(
          `🧭 羅盤方位尚未對準！目前 ${currentBearing}°，請拖曳環景對準約 ${step.targetBearing}° 方向再鎖定！`,
          'warn'
        );
        return;
      }

      // Play authentic tool feedback!
      sound.playToolSound(step.requiredTool);

      if (step.requiredTool === 'uv_camera') {
        setFlashActive(true);
        setTimeout(() => setFlashActive(false), 320);
      }

      const finishAction = () => {
        if (step.quiz) {
          setActiveQuiz({ mineId: relatedMine.id, step, wrongAttempt: false });
        } else {
          onCompleteStep(relatedMine.id, step.id);
          showFeedback(`🎉 勘察完成：「${step.title}」！`, 'success');
        }
      };

      if (step.requiredTool === 'gas_detector' || step.requiredTool === 'grappling_kit') {
        setScanningText(
          step.requiredTool === 'gas_detector'
            ? '正在量測 CH₄ 沼氣濃度與通風氣流…（0.12% 安全值）'
            : '正在架設鋼索鉤爪與相思木楔補強支撐…'
        );
        setTimeout(() => {
          setScanningText(null);
          finishAction();
        }, 850);
      } else {
        finishAction();
      }
    }
  };

  // Compute panoramic shift (-0% to -33.33% on a 150% wide panoramic canvas so full mine landmarks & hotspots stay well framed!)
  const translateXPercent = -(panRatio * 33.33);

  // Sync road node if user walks via street view arrows to another node
  const handleNavArrow = (targetSceneId: string) => {
    sound.playFootstep();
    onChangeScene(targetSceneId);
  };

  // Find current road/mine node for address subtitle
  const linkedMapNode = MAP_NODES.find((n) => n.streetViewSceneId === sceneId);

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1500,
        background: '#05080f',
        overflow: 'hidden',
        cursor: isDragging ? 'grabbing' : isUvOn ? 'crosshair' : 'grab',
      }}
    >
      {/* REAL GOOGLE STREET VIEW PANORAMA (when API Key is configured & outdoor scene) */}
      {hasApiKey && preferRealGsv && !scene.isDark && (
        <RealGoogleStreetView
          apiKey={gameState.googleMapsApiKey}
          lat={scene.coords[0]}
          lng={scene.coords[1]}
          heading={scene.initialYaw}
          pitch={0}
          interactive={true}
          onHeadingChange={(h) => setRealGsvHeading(h)}
          onStatusChange={setRealGsvStatus}
        />
      )}

      {/* PANORAMIC 360° SCENE CANVAS (mine relic photo / street fallback + interactive hotspots) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: 0,
          width: showingRealGsv ? '100%' : '150%',
          transform: showingRealGsv ? 'none' : `translateX(${translateXPercent}%)`,
          transition: isDragging ? 'none' : 'transform 0.14s ease-out',
          pointerEvents: showingRealGsv ? 'none' : 'auto',
          zIndex: showingRealGsv ? 18 : 2,
        }}
      >
        {!showingRealGsv && (
          <img
            src={scene.imageUrl}
            alt={scene.title}
            draggable={false}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 42%',
              transform: 'scale(1.05)',
              filter:
                scene.atmosphere === 'dark_tunnel'
                  ? 'brightness(0.62) contrast(1.18)'
                  : scene.atmosphere === 'sunset_ruin'
                  ? 'sepia(0.18) contrast(1.06)'
                  : 'contrast(1.04)',
            }}
          />
        )}

        {/* Atmospheric Rain / Mist Layers */}
        {(scene.atmosphere === 'rainy' || scene.atmosphere === 'coastal') && (
          <div className="keelung-rain-layer" />
        )}
        {(scene.atmosphere === 'misty' || scene.atmosphere === 'coastal') && (
          <div className="keelung-mist-layer" />
        )}

        {/* INTERACTIVE SCENE HOTSPOTS */}
        {scene.hotspots.map((hs) => {
          const isStepDone = hs.missionStepId ? gameState.completedStepIds.includes(hs.missionStepId) : false;
          const npc = hs.npcId ? NPC_MAP[hs.npcId] : null;
          const reqTool = hs.requiredTool ? TOOL_MAP[hs.requiredTool] : null;

          // Visibility rules for realism!
          const hiddenInDark = hs.requiresLight && !isHeadlampOn && !isStepDone;
          const compassAligned =
            hs.targetBearing === undefined ||
            isStepDone ||
            (isCompassOn && bearingDiff(currentBearing, hs.targetBearing) <= 28);

          // Even when hidden in dark or unaligned, show a subtle faint shimmer when close or give guidance
          const opacity = hiddenInDark ? 0.14 : !compassAligned ? 0.28 : 1;

          return (
            <button
              key={hs.id}
              className="hotspot-beacon"
              onClick={() => handleHotspotClick(hs)}
              style={{
                left: `${hs.xPercent}%`,
                top: `${hs.yPercent}%`,
                opacity,
                pointerEvents: 'auto',
              }}
            >
              <div
                className={`hotspot-ring ${
                  isStepDone ? 'done' : hs.kind === 'npc' ? 'npc' : hs.kind === 'mission' ? 'mission' : 'inspect'
                }`}
              >
                <span>
                  {isStepDone
                    ? '✅'
                    : hs.kind === 'npc'
                    ? npc?.avatarEmoji || '💬'
                    : reqTool
                    ? reqTool.icon
                    : '🔍'}
                </span>
                <span>
                  {hiddenInDark
                    ? '？？？ (需開啟礦工頭燈照明)'
                    : hs.kind === 'npc' && npc
                    ? `${npc.name}（點擊對話）`
                    : hs.label}
                </span>
                {hs.targetBearing !== undefined && !isStepDone && (
                  <span
                    style={{
                      fontSize: 11,
                      background: compassAligned ? '#16a34a' : 'rgba(0,0,0,0.45)',
                      padding: '1px 6px',
                      borderRadius: 999,
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {compassAligned ? `已鎖定 ${hs.targetBearing}°` : '需羅盤校準'}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* DARKNESS + DYNAMIC HEADLAMP SPOTLIGHT OVERLAY */}
      {scene.isDark && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 28,
            background: isHeadlampOn
              ? `radial-gradient(circle 240px at ${cursorPos.x}% ${cursorPos.y}%, rgba(255, 240, 195, 0.06) 0%, rgba(255, 224, 150, 0.08) 42%, rgba(4, 7, 13, 0.88) 78%, rgba(2, 4, 9, 0.96) 100%)`
              : 'rgba(3, 6, 12, 0.84)',
            transition: 'background 0.1s linear',
          }}
        />
      )}

      {/* UV CAMERA VIEWFINDER + PURPLE LENS OVERLAY */}
      {isUvOn && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 29,
            background: `radial-gradient(circle 165px at ${cursorPos.x}% ${cursorPos.y}%, rgba(168, 85, 247, 0.24) 0%, rgba(126, 34, 206, 0.12) 55%, rgba(15, 10, 35, 0.15) 100%)`,
          }}
        >
          {/* DSLR Corner Brackets */}
          <div
            style={{
              position: 'absolute',
              inset: '14% 18%',
              border: '1px dashed rgba(192, 132, 252, 0.5)',
              borderRadius: 12,
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: '15%',
              left: '19%',
              fontFamily: 'var(--font-mono)',
              fontSize: 12,
              color: '#e9d5ff',
              background: 'rgba(88, 28, 135, 0.65)',
              padding: '2px 8px',
              borderRadius: 6,
            }}
          >
            UV-365nm 顯影模式 ON｜對準碑文／遺構點擊拍攝
          </div>
        </div>
      )}

      {/* CAMERA SHUTTER FLASH */}
      {flashActive && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 60,
            background: '#ffffff',
            opacity: 0.85,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* COMPASS AZIMUTH TAPE HUD (Top Center below Address Card level) */}
      {isCompassOn && (
        <div
          style={{
            position: 'absolute',
            top: 98,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 40,
            background: isCompassLocked ? 'rgba(21, 128, 61, 0.92)' : 'rgba(15, 23, 42, 0.9)',
            border: `2px solid ${isCompassLocked ? '#4ade80' : '#60a5fa'}`,
            borderRadius: 16,
            padding: '8px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          <Compass size={22} color={isCompassLocked ? '#bbf7d0' : '#60a5fa'} />
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 18, fontWeight: 900 }}>
              {currentBearing}° <span style={{ fontSize: 13 }}>{getCardinalLabel(currentBearing)}</span>
            </div>
            <div style={{ fontSize: 11, color: isCompassLocked ? '#dcfce7' : '#93c5fd' }}>
              {isCompassLocked
                ? '✓ 目標方位已鎖定！點擊亮起遺址完成測繪'
                : '左右拖曳畫面旋轉視角，對準 NPC 提示方位角'}
            </div>
          </div>
        </div>
      )}

      {/* GAS DETECTOR LIVE GAUGE HUD */}
      {isGasOn && (
        <div
          style={{
            position: 'absolute',
            top: 88,
            right: 18,
            zIndex: 40,
            background: 'rgba(6, 28, 22, 0.92)',
            border: '1.5px solid #10b981',
            borderRadius: 14,
            padding: '10px 14px',
            fontFamily: 'var(--font-mono)',
            fontSize: 12,
            color: '#6ee7b7',
            boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
            pointerEvents: 'none',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, marginBottom: 4 }}>
            <Radio size={14} color="#34d399" /> DAVY 沼氣偵測儀
          </div>
          <div>CH₄ 甲烷：0.12% (安全)</div>
          <div>O₂ 氧氣：20.6%｜對流：穩定</div>
        </div>
      )}

      {/* TOP-LEFT: Google Street View Signature Address Card */}
      <div
        style={{
          position: 'absolute',
          top: 14,
          left: 14,
          zIndex: 45,
          display: 'flex',
          alignItems: 'stretch',
          gap: 8,
          maxWidth: 'min(430px, calc(100vw - 140px))',
        }}
      >
        <button
          onClick={() => {
            sound.playClick();
            onCloseToMap();
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '10px 14px',
            borderRadius: 12,
            background: 'rgba(15, 23, 42, 0.88)',
            border: '1px solid rgba(255,255,255,0.22)',
            color: '#fff',
            fontWeight: 800,
            fontSize: 13,
            whiteSpace: 'nowrap',
            flexShrink: 0,
            backdropFilter: 'blur(8px)',
            boxShadow: '0 6px 20px rgba(0,0,0,0.4)',
          }}
        >
          <ArrowLeft size={17} />
          <span>返回地圖</span>
        </button>

        <div
          style={{
            background: 'rgba(15, 23, 42, 0.86)',
            border: '1px solid rgba(255,255,255,0.18)',
            borderRadius: 12,
            padding: '8px 14px',
            backdropFilter: 'blur(8px)',
            boxShadow: '0 6px 20px rgba(0,0,0,0.4)',
          }}
        >
          <div style={{ fontSize: 14, fontWeight: 900, color: '#fff' }}>{scene.title}</div>
          <div style={{ fontSize: 11, color: '#cbd5e1', marginTop: 2 }}>{scene.addressLabel}</div>
          <div style={{ fontSize: 10, color: '#94a3b8', fontFamily: 'var(--font-mono)', marginTop: 2, whiteSpace: 'nowrap' }}>
            GPS {scene.coords[0].toFixed(4)}°N, {scene.coords[1].toFixed(4)}°E｜拖曳環視 360°
          </div>
        </div>
      </div>

      {/* TOP-RIGHT: Persistent Explorer Status (HP, Money, Equipment) + Action Buttons + Compass */}
      <div
        style={{
          position: 'absolute',
          top: 14,
          right: 14,
          zIndex: 45,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 8,
          maxWidth: 'calc(100vw - 440px)',
        }}
      >
        <ExplorerStatusBar
          gameState={gameState}
          compact
          onOpenFoodShop={onOpenFoodShop}
          onOpenTradingPost={onOpenTradingPost}
          onOpenCrafting={onOpenCrafting}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
        {hasApiKey && !scene.isDark && (
          <button
            onClick={() => {
              sound.playClick();
              setPreferRealGsv((v) => !v);
            }}
            style={{
              padding: '9px 13px',
              borderRadius: 999,
              background: showingRealGsv ? '#16a34a' : 'rgba(15, 23, 42, 0.88)',
              border: '1px solid rgba(74, 222, 128, 0.6)',
              color: '#fff',
              fontSize: 12,
              fontWeight: 800,
              whiteSpace: 'nowrap',
            }}
          >
            {showingRealGsv
              ? isRoadScene
                ? '🌐 真實 Google 街景 ON'
                : '⛏️ 切回礦坑遺址實景圖（找任務目標）'
              : isRoadScene
              ? '🌐 切換真實 Google 街景'
              : '🌐 查看周邊 Google 街道實景'}
          </button>
        )}

        {relatedMine && (
          <button
            onClick={() => {
              sound.playClick();
              onEnter3DMine(relatedMine.id);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '9px 14px',
              borderRadius: 999,
              background: 'linear-gradient(135deg, #f59e0b, #ea580c)',
              border: '1.5px solid #fef08a',
              color: '#fff',
              fontSize: 12,
              fontWeight: 900,
              boxShadow: '0 4px 16px rgba(234, 88, 12, 0.45)',
              whiteSpace: 'nowrap',
            }}
          >
            <Pickaxe size={15} />
            <span>進入 3D 礦坑挖礦</span>
          </button>
        )}

        <button
          onClick={() => {
            sound.playClick();
            onOpenNotebook();
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '9px 14px',
            borderRadius: 999,
            background: 'rgba(15, 23, 42, 0.88)',
            border: '1px solid rgba(96, 165, 250, 0.5)',
            color: '#fff',
            fontSize: 12,
            fontWeight: 700,
            backdropFilter: 'blur(8px)',
          }}
        >
          <BookOpen size={15} color="#60a5fa" />
          <span>查看提示手札</span>
        </button>

        {/* Rotating Compass Ring */}
        <div
          title={`目前視角方位：${currentBearing}°`}
          style={{
            width: 54,
            height: 54,
            borderRadius: '50%',
            background: 'rgba(15, 23, 42, 0.88)',
            border: '2px solid rgba(255,255,255,0.3)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 6px 20px rgba(0,0,0,0.4)',
          }}
        >
          <div
            style={{
              transform: `rotate(${-currentBearing}deg)`,
              transition: 'transform 0.1s linear',
              fontSize: 13,
              fontWeight: 900,
              color: '#ef4444',
              lineHeight: 1,
            }}
          >
            ▲N
          </div>
          <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: '#e2e8f0', marginTop: 2 }}>
            {currentBearing}°
          </div>
        </div>
        </div>
      </div>

      {/* FEEDBACK / SCANNING BANNER */}
      {(feedback || scanningText) && (
        <div
          style={{
            position: 'absolute',
            top: isCompassOn ? 156 : 86,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 50,
            maxWidth: 'min(540px, calc(100vw - 32px))',
            padding: '10px 18px',
            borderRadius: 14,
            background:
              scanningText || feedback?.tone === 'info'
                ? 'rgba(15, 23, 42, 0.94)'
                : feedback?.tone === 'warn'
                ? 'rgba(124, 45, 18, 0.95)'
                : 'rgba(20, 83, 45, 0.95)',
            border: `1.5px solid ${
              scanningText || feedback?.tone === 'info'
                ? '#38bdf8'
                : feedback?.tone === 'warn'
                ? '#fb923c'
                : '#4ade80'
            }`,
            color: '#fff',
            fontSize: 13,
            fontWeight: 700,
            lineHeight: 1.5,
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
            textAlign: 'center',
          }}
        >
          {scanningText || feedback?.text}
        </div>
      )}

      {/* TOP-LEFT BELOW ADDRESS: Scene Mission Progress Card (never collides with bottom tool belt!) */}
      <div
        className="desktop-only"
        style={{
          position: 'absolute',
          top: 96,
          left: 14,
          zIndex: 42,
          width: 270,
          background: 'rgba(15, 23, 42, 0.88)',
          border: '1px solid rgba(148,163,184,0.28)',
          borderRadius: 14,
          padding: 12,
          backdropFilter: 'blur(8px)',
          boxShadow: '0 8px 26px rgba(0,0,0,0.45)',
        }}
      >
        {relatedMine ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 800, color: '#fbbf24', marginBottom: 6 }}>
              <Sparkles size={14} /> {relatedMine.questTitle}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              {relatedMine.steps.map((st) => {
                const done = gameState.completedStepIds.includes(st.id);
                const tool = TOOL_MAP[st.requiredTool];
                return (
                  <div
                    key={st.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 11,
                      color: done ? '#86efac' : '#e2e8f0',
                      opacity: done ? 0.85 : 1,
                    }}
                  >
                    {done ? <CheckCircle2 size={13} color="#4ade80" /> : <span>{tool.icon}</span>}
                    <span style={{ textDecoration: done ? 'line-through' : 'none' }}>{st.title}</span>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 800, color: '#60a5fa', marginBottom: 4 }}>
              <MapIcon size={14} /> 基隆道路街景模式
            </div>
            <p style={{ fontSize: 11, color: '#cbd5e1', lineHeight: 1.5 }}>
              {linkedMapNode ? linkedMapNode.description : scene.description}
            </p>
          </>
        )}
      </div>

      {/* BOTTOM-CENTER: Google Street View Ground Navigation Chevrons */}
      <div
        style={{
          position: 'absolute',
          bottom: 102,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 45,
          display: 'flex',
          gap: 10,
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}
      >
        {scene.navArrows.map((arrow, idx) => (
          <button
            key={idx}
            className="sv-chevron-btn"
            onClick={() => handleNavArrow(arrow.targetSceneId)}
          >
            {arrow.direction === 'forward' && <ArrowUp size={16} />}
            {arrow.direction === 'back' && <ArrowDown size={16} />}
            {arrow.direction === 'left' && <ArrowLeft size={16} />}
            {arrow.direction === 'right' && <ArrowRight size={16} />}
            <span>{arrow.label}</span>
          </button>
        ))}

        {relatedMine && (
          <button
            className="sv-chevron-btn"
            onClick={() => {
              sound.playClick();
              onEnter3DMine(relatedMine.id);
            }}
            style={{
              background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.96), rgba(234, 88, 12, 0.96))',
              border: '2px solid #fef08a',
              boxShadow: '0 0 24px rgba(245, 158, 11, 0.65)',
            }}
          >
            <Pickaxe size={16} />
            <span>深入 3D 坑道挖礦＆打怪（Minecraft 3D）</span>
          </button>
        )}
      </div>

      {/* BOTTOM-CENTER/RIGHT: Equipped Tool Quick Belt */}
      <div
        style={{
          position: 'absolute',
          bottom: 16,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 46,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          background: 'rgba(15, 23, 42, 0.92)',
          border: '1px solid rgba(255,255,255,0.2)',
          borderRadius: 18,
          padding: '8px 12px',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 10px 30px rgba(0,0,0,0.55)',
          maxWidth: 'calc(100vw - 24px)',
          overflowX: 'auto',
        }}
      >
        {gameState.equippedTools.map((tId, idx) => {
          const tool = TOOL_MAP[tId];
          const isSelected = activeTool === tId;
          return (
            <button
              key={tId}
              onClick={() => {
                sound.playClick();
                onSelectActiveTool(tId);
                showFeedback(`已切換為【${tool.icon} ${tool.name}】：${tool.usageTip}`, 'info');
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                padding: '8px 13px',
                borderRadius: 12,
                background: isSelected ? tool.color : 'rgba(30, 41, 59, 0.85)',
                color: '#fff',
                border: isSelected ? '2px solid #ffffff' : '1px solid rgba(148,163,184,0.3)',
                fontWeight: 800,
                fontSize: 13,
                whiteSpace: 'nowrap',
                boxShadow: isSelected ? `0 0 18px ${tool.color}88` : 'none',
                transition: 'all 0.15s',
              }}
            >
              <span style={{ fontSize: 17 }}>{tool.icon}</span>
              <span>{tool.shortName}</span>
              <span style={{ fontSize: 10, opacity: 0.75, fontFamily: 'var(--font-mono)' }}>[{idx + 1}]</span>
            </button>
          );
        })}

        <button
          onClick={() => {
            sound.playClick();
            onOpenToolBelt();
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            padding: '8px 12px',
            borderRadius: 12,
            background: 'rgba(245, 158, 11, 0.18)',
            border: '1px dashed #f59e0b',
            color: '#fde68a',
            fontSize: 12,
            fontWeight: 700,
            whiteSpace: 'nowrap',
          }}
        >
          <Wrench size={14} />
          <span>更換裝備</span>
        </button>
      </div>

      {/* IN-SCENE CLUE DEDUCTION QUIZ MODAL */}
      {activeQuiz && activeQuiz.step.quiz && (
        <div className="modal-backdrop" style={{ zIndex: 70 }}>
          <div className="panel-card" style={{ width: 'min(520px, 100%)', padding: 24 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#fbbf24', marginBottom: 6 }}>
              🧩 現場考據解謎｜依據 NPC 提示作答
            </div>
            <h3 style={{ fontSize: 18, fontWeight: 900, lineHeight: 1.45, marginBottom: 16 }}>
              {activeQuiz.step.quiz.question}
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {activeQuiz.step.quiz.options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    if (idx === activeQuiz.step.quiz!.correctIndex) {
                      sound.playClueUnlock();
                      onCompleteStep(activeQuiz.mineId, activeQuiz.step.id);
                      showFeedback(`🎉 ${activeQuiz.step.quiz!.successText}`, 'success');
                      setActiveQuiz(null);
                    } else {
                      sound.playClick();
                      setActiveQuiz({ ...activeQuiz, wrongAttempt: true });
                    }
                  }}
                  style={{
                    padding: '12px 16px',
                    borderRadius: 12,
                    background: 'rgba(30, 41, 59, 0.9)',
                    border: '1px solid rgba(148,163,184,0.32)',
                    textAlign: 'left',
                    fontSize: 14,
                    fontWeight: 700,
                    color: '#f8fafc',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#f59e0b';
                    e.currentTarget.style.background = 'rgba(245, 158, 11, 0.16)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(148,163,184,0.32)';
                    e.currentTarget.style.background = 'rgba(30, 41, 59, 0.9)';
                  }}
                >
                  {String.fromCharCode(65 + idx)}. {opt}
                </button>
              ))}
            </div>

            {activeQuiz.wrongAttempt && (
              <div
                style={{
                  marginTop: 14,
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'rgba(234, 88, 12, 0.18)',
                  border: '1px solid #fb923c',
                  fontSize: 12,
                  color: '#fed7aa',
                }}
              >
                💡 提示：{activeQuiz.step.quiz.hintText}
              </div>
            )}

            <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setActiveQuiz(null)}
                style={{ fontSize: 13, color: '#94a3b8', padding: '6px 12px' }}
              >
                先回去翻探險手札
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

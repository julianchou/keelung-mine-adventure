import React, { useMemo, useState } from 'react';
import { Check, Flame, Lock, MapPin, Shield, Sparkles, Sword, X } from 'lucide-react';
import {
  JADE_AMULET_RECIPE,
  JADE_POTION_RECIPE,
  PORTAL_CORE_RECIPE,
  SPECIAL_ORES,
  SPECIAL_ORE_MAP,
  TURBO_PICKAXE_RECIPE,
  WEAPONS,
} from '../data/craftingAndMonsters';
import { COAL_GRADE_MAP } from '../data/economy';
import { MAP_NODES, MAP_NODE_MAP } from '../data/routesAndNpcs';
import { CoalGradeId, GameSaveState, SpecialOreId, WeaponId } from '../types/game';
import { sound } from '../utils/sound';

interface CraftingModalProps {
  gameState: GameSaveState;
  onCraftPortalCore: () => void;
  onCreatePermanentPortal: (fromNodeId: string, toNodeId: string) => void;
  onUsePortal?: (targetNodeId: string) => void;
  onCraftWeapon: (weaponId: WeaponId) => void;
  onEquipWeapon: (weaponId: WeaponId) => void;
  onCraftTurboPickaxe: () => void;
  onCraftPotion: () => void;
  onCraftJadeAmulet: () => void;
  onClose: () => void;
}

export const CraftingModal: React.FC<CraftingModalProps> = ({
  gameState,
  onCraftPortalCore,
  onCreatePermanentPortal,
  onUsePortal,
  onCraftWeapon,
  onEquipWeapon,
  onCraftTurboPickaxe,
  onCraftPotion,
  onCraftJadeAmulet,
  onClose,
}) => {
  const [tab, setTab] = useState<'portal' | 'weapons' | 'combos'>('portal');
  const [showRoadNodes, setShowRoadNodes] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // One endpoint of a new portal is ALWAYS fixed to the player's current location
  const portalFrom = gameState.currentNodeId;
  const currentLocationNode = MAP_NODE_MAP[portalFrom];

  const isLinkedWithCurrent = (targetNodeId: string) =>
    gameState.permanentPortals.some(
      (p) =>
        (p.fromNodeId === portalFrom && p.toNodeId === targetNodeId) ||
        (p.fromNodeId === targetNodeId && p.toNodeId === portalFrom)
    );

  // Eligible destinations to choose from (everything except current location)
  const primaryDestinations = useMemo(
    () => MAP_NODES.filter((n) => (n.type === 'hq' || n.type === 'mine') && n.id !== portalFrom),
    [portalFrom]
  );
  const roadDestinations = useMemo(
    () => MAP_NODES.filter((n) => n.type === 'road' && n.id !== portalFrom),
    [portalFrom]
  );

  // Pick a smart default destination (prefer HQ if away from HQ, else first unlinked mine)
  const defaultDestId = useMemo(() => {
    if (portalFrom !== 'node_hq' && !isLinkedWithCurrent('node_hq')) {
      return 'node_hq';
    }
    const firstUnlinked = primaryDestinations.find((n) => !isLinkedWithCurrent(n.id));
    return firstUnlinked?.id || primaryDestinations[0]?.id || roadDestinations[0]?.id || '';
  }, [portalFrom, primaryDestinations, roadDestinations, gameState.permanentPortals]);

  const [selectedDestId, setSelectedDestId] = useState<string>(defaultDestId);

  // Always resolve to a valid destination different from current location
  const portalTo =
    selectedDestId && selectedDestId !== portalFrom && MAP_NODE_MAP[selectedDestId]
      ? selectedDestId
      : defaultDestId;

  const hasEnoughMaterials = (recipe: Partial<Record<SpecialOreId | CoalGradeId, number>>): boolean => {
    return Object.entries(recipe).every(([key, req]) => {
      if (!req) return true;
      if (key in gameState.specialOres) {
        return (gameState.specialOres[key as SpecialOreId] || 0) >= req;
      }
      return (gameState.coalInventory[key as CoalGradeId] || 0) >= req;
    });
  };

  const renderRecipePills = (recipe: Partial<Record<SpecialOreId | CoalGradeId, number>>) => (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
      {Object.entries(recipe).map(([key, req]) => {
        if (!req) return null;
        const isSpecial = key in SPECIAL_ORE_MAP;
        const icon = isSpecial ? SPECIAL_ORE_MAP[key as SpecialOreId].icon : COAL_GRADE_MAP[key as CoalGradeId].icon;
        const name = isSpecial ? SPECIAL_ORE_MAP[key as SpecialOreId].name : COAL_GRADE_MAP[key as CoalGradeId].name;
        const owned = isSpecial
          ? gameState.specialOres[key as SpecialOreId] || 0
          : gameState.coalInventory[key as CoalGradeId] || 0;
        const enough = owned >= req;
        return (
          <span
            key={key}
            style={{
              fontSize: 11,
              fontWeight: 700,
              padding: '3px 9px',
              borderRadius: 999,
              background: enough ? 'rgba(22, 163, 74, 0.2)' : 'rgba(239, 68, 68, 0.18)',
              border: `1px solid ${enough ? '#4ade80' : '#f87171'}`,
              color: enough ? '#bbf7d0' : '#fecaca',
            }}
          >
            {icon} {name} {owned}/{req}
          </span>
        );
      })}
    </div>
  );

  const portalAlreadyExists = isLinkedWithCurrent(portalTo);

  const handleBuildPortal = () => {
    if (gameState.portalCores <= 0 || !portalTo || portalFrom === portalTo || portalAlreadyExists) return;
    const fromName = MAP_NODE_MAP[portalFrom]?.name || portalFrom;
    const toName = MAP_NODE_MAP[portalTo]?.name || portalTo;
    if (
      window.confirm(
        `確定要建立永久任意門：\n【${fromName}（現在位置）】 ↔ 【${toName}】嗎？\n\n⚠️ 注意：任意門設定後將永久鎖定，無法刪除或修改！往後雙向穿越此門完全免費 ($0)。`
      )
    ) {
      sound.playPortalWarp();
      onCreatePermanentPortal(portalFrom, portalTo);
      setNotice(`🌀 永久任意門已建立：【${fromName}】↔【${toName}】，往後雙向免費瞬移！`);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="panel-card"
        style={{ width: 'min(860px, 100%)', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 22px',
            background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.3), rgba(234, 88, 12, 0.24))',
            borderBottom: '1px solid rgba(148,163,184,0.22)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #a855f7, #f97316)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Flame size={23} color="#fff" />
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 900 }}>黑金礦石合成工坊＆永久任意門鍛造所</div>
              <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 2 }}>
                運用 3D 礦坑挖到或打怪掉落的特殊礦石，合成永久免費任意門、神兵武器與強化裝備！
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: 'rgba(148,163,184,0.18)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Special Ores Inventory Bar */}
        <div
          style={{
            padding: '10px 20px',
            background: 'rgba(15, 23, 42, 0.84)',
            borderBottom: '1px solid rgba(148,163,184,0.16)',
            display: 'flex',
            gap: 10,
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          {SPECIAL_ORES.map((ore) => (
            <div
              key={ore.id}
              title={ore.description}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '5px 11px',
                borderRadius: 999,
                background: 'rgba(30, 41, 59, 0.9)',
                border: `1px solid ${ore.color}66`,
                fontSize: 12,
                fontWeight: 800,
              }}
            >
              <span>{ore.icon}</span>
              <span style={{ color: '#e2e8f0' }}>{ore.name}</span>
              <span style={{ color: ore.color, fontFamily: 'var(--font-mono)' }}>
                x{gameState.specialOres[ore.id] || 0}
              </span>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div
          style={{
            display: 'flex',
            gap: 8,
            padding: '10px 20px 0',
            borderBottom: '1px solid rgba(148,163,184,0.18)',
          }}
        >
          {(
            [
              { id: 'portal', label: `🌀 永久時空任意門 (核心: ${gameState.portalCores})` },
              { id: 'weapons', label: `⚔️ 礦石鍛造武器 (${gameState.unlockedWeapons.length}/${WEAPONS.length})` },
              { id: 'combos', label: '🛡️ 特殊組合裝備與藥水' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => {
                sound.playClick();
                setTab(t.id);
              }}
              style={{
                padding: '9px 14px',
                borderBottom: tab === t.id ? '3px solid #c084fc' : '3px solid transparent',
                color: tab === t.id ? '#e9d5ff' : '#94a3b8',
                fontWeight: 800,
                fontSize: 13,
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Body */}
        <div style={{ padding: 20, overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {notice && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 12,
                background: 'rgba(22, 163, 74, 0.2)',
                border: '1px solid #4ade80',
                color: '#bbf7d0',
                fontSize: 13,
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Sparkles size={16} /> {notice}
            </div>
          )}

          {/* TAB 1: PERMANENT FREE TELEPORT PORTALS */}
          {tab === 'portal' && (
            <>
              <div
                style={{
                  padding: 16,
                  borderRadius: 14,
                  background: 'linear-gradient(145deg, rgba(168, 85, 247, 0.16), rgba(15, 23, 42, 0.92))',
                  border: '1.5px solid #a855f7',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 900, color: '#e9d5ff' }}>
                      步驟 1：合成「🌀 黑金任意門核心」
                    </div>
                    <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 3 }}>
                      在 3D 礦坑深處開採紫色「🌀 折光界石」或擊敗強大怪物即可取得！
                    </div>
                    {renderRecipePills(PORTAL_CORE_RECIPE)}
                  </div>

                  <button
                    disabled={!hasEnoughMaterials(PORTAL_CORE_RECIPE)}
                    onClick={() => {
                      sound.playCraftSuccess();
                      onCraftPortalCore();
                      setNotice('✨ 成功合成 1 顆「🌀 黑金任意門核心」！現在可以在下方設定起迄點了！');
                    }}
                    style={{
                      padding: '10px 18px',
                      borderRadius: 999,
                      background: hasEnoughMaterials(PORTAL_CORE_RECIPE)
                        ? 'linear-gradient(135deg, #a855f7, #7e22ce)'
                        : 'rgba(71, 85, 105, 0.5)',
                      color: '#fff',
                      fontSize: 13,
                      fontWeight: 900,
                      opacity: hasEnoughMaterials(PORTAL_CORE_RECIPE) ? 1 : 0.55,
                      cursor: hasEnoughMaterials(PORTAL_CORE_RECIPE) ? 'pointer' : 'not-allowed',
                    }}
                  >
                    合成任意門核心（目前持有：{gameState.portalCores}）
                  </button>
                </div>
              </div>

              <div
                style={{
                  padding: 16,
                  borderRadius: 14,
                  background: 'rgba(30, 41, 59, 0.78)',
                  border: '1px solid rgba(148,163,184,0.26)',
                }}
              >
                <div style={{ fontSize: 15, fontWeight: 900, color: '#fff', marginBottom: 6 }}>
                  步驟 2：設定任意門起迄點（其中一端固定為現在位置・另一端用選的！）
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: '#fde68a',
                    background: 'rgba(234, 88, 12, 0.16)',
                    border: '1px solid rgba(251, 146, 60, 0.45)',
                    padding: '8px 12px',
                    borderRadius: 10,
                    marginBottom: 12,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <Lock size={15} style={{ flexShrink: 0 }} />
                  <span>
                    任意門其中一個起迄點<strong>必定鎖定在你現在所在的位置</strong>，且一旦架設完成就<strong>無法刪除或搬移</strong>！往後雙向穿越完全<strong>免費（NT$ 0）</strong>。
                  </span>
                </div>

                {/* Endpoint A (Fixed to Current Location) ↔ Endpoint B (Selected Destination) Preview */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr auto 1fr',
                    gap: 10,
                    alignItems: 'stretch',
                    marginBottom: 14,
                  }}
                >
                  <div
                    style={{
                      padding: '10px 12px',
                      borderRadius: 12,
                      background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.28), rgba(15, 23, 42, 0.92))',
                      border: '1.5px solid #60a5fa',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      gap: 4,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 800,
                        color: '#93c5fd',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <MapPin size={12} /> 端點 A：現在所在位置（固定鎖定）
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 900, color: '#fff' }}>
                      {currentLocationNode?.type === 'hq'
                        ? '🚉'
                        : currentLocationNode?.type === 'mine'
                        ? '⛏️'
                        : '📍'}{' '}
                      [{currentLocationNode?.district || '基隆'}] {currentLocationNode?.name || portalFrom}
                    </div>
                    <div style={{ fontSize: 11, color: '#cbd5e1' }}>
                      想從其他礦坑架設？先移動到該地點再開啟工坊
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 22,
                      color: '#c084fc',
                      fontWeight: 900,
                    }}
                  >
                    ↔
                  </div>

                  <div
                    style={{
                      padding: '10px 12px',
                      borderRadius: 12,
                      background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.28), rgba(15, 23, 42, 0.92))',
                      border: '1.5px solid #c084fc',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      gap: 4,
                    }}
                  >
                    <div style={{ fontSize: 11, fontWeight: 800, color: '#e9d5ff' }}>
                      🌀 端點 B：已選擇的連接目的地
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 900, color: '#fff' }}>
                      {MAP_NODE_MAP[portalTo]?.type === 'hq'
                        ? '🚉'
                        : MAP_NODE_MAP[portalTo]?.type === 'mine'
                        ? '⛏️'
                        : '📍'}{' '}
                      [{MAP_NODE_MAP[portalTo]?.district || '基隆'}] {MAP_NODE_MAP[portalTo]?.name || '請點選下方地點'}
                    </div>
                    <div style={{ fontSize: 11, color: portalAlreadyExists ? '#fde047' : '#86efac' }}>
                      {portalAlreadyExists ? '⚠️ 與目前位置已有任意門，請改選其他地點' : '✓ 點選下方卡片即可更換目的地'}
                    </div>
                  </div>
                </div>

                {/* Visual Destination Picker Grid */}
                <div style={{ marginBottom: 12 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 8,
                    }}
                  >
                    <span style={{ fontSize: 12, fontWeight: 800, color: '#e9d5ff' }}>
                      請點選要連接的另一端地點（交易站＆10 大煤礦）：
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setShowRoadNodes((prev) => !prev);
                      }}
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: '#93c5fd',
                        padding: '3px 9px',
                        borderRadius: 999,
                        background: 'rgba(30, 41, 59, 0.9)',
                        border: '1px solid rgba(147, 197, 253, 0.35)',
                      }}
                    >
                      {showRoadNodes ? '隱藏街道節點 ▲' : `顯示其他街道節點 (+${roadDestinations.length}) ▼`}
                    </button>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(195px, 1fr))',
                      gap: 8,
                    }}
                  >
                    {primaryDestinations.map((loc) => {
                      const isSelected = portalTo === loc.id;
                      const alreadyLinked = isLinkedWithCurrent(loc.id);
                      const icon = loc.type === 'hq' ? '🚉' : '⛏️';
                      return (
                        <button
                          key={loc.id}
                          type="button"
                          disabled={alreadyLinked}
                          onClick={() => {
                            sound.playClick();
                            setSelectedDestId(loc.id);
                          }}
                          style={{
                            textAlign: 'left',
                            padding: '8px 10px',
                            borderRadius: 10,
                            background: alreadyLinked
                              ? 'rgba(15, 23, 42, 0.55)'
                              : isSelected
                              ? 'linear-gradient(135deg, rgba(168, 85, 247, 0.38), rgba(124, 58, 237, 0.25))'
                              : 'rgba(15, 23, 42, 0.82)',
                            border: alreadyLinked
                              ? '1px dashed rgba(148, 163, 184, 0.35)'
                              : isSelected
                              ? '2px solid #d8b4fe'
                              : '1px solid rgba(148, 163, 184, 0.28)',
                            color: alreadyLinked ? '#64748b' : '#fff',
                            cursor: alreadyLinked ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 2,
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                            <span style={{ fontSize: 10, fontWeight: 800, color: alreadyLinked ? '#64748b' : '#c084fc' }}>
                              {icon} {loc.district}
                            </span>
                            {alreadyLinked ? (
                              <span style={{ fontSize: 10, color: '#4ade80', fontWeight: 800 }}>✓ 已連接</span>
                            ) : isSelected ? (
                              <span style={{ fontSize: 10, color: '#fde047', fontWeight: 900 }}>● 已選擇</span>
                            ) : null}
                          </div>
                          <div style={{ fontSize: 12, fontWeight: 800, lineHeight: 1.3 }}>{loc.name}</div>
                        </button>
                      );
                    })}
                  </div>

                  {showRoadNodes && roadDestinations.length > 0 && (
                    <div style={{ marginTop: 10 }}>
                      <div style={{ fontSize: 11, fontWeight: 800, color: '#94a3b8', marginBottom: 6 }}>
                        📍 基隆各區街道與轉運站：
                      </div>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fill, minmax(195px, 1fr))',
                          gap: 8,
                        }}
                      >
                        {roadDestinations.map((loc) => {
                          const isSelected = portalTo === loc.id;
                          const alreadyLinked = isLinkedWithCurrent(loc.id);
                          return (
                            <button
                              key={loc.id}
                              type="button"
                              disabled={alreadyLinked}
                              onClick={() => {
                                sound.playClick();
                                setSelectedDestId(loc.id);
                              }}
                              style={{
                                textAlign: 'left',
                                padding: '8px 10px',
                                borderRadius: 10,
                                background: alreadyLinked
                                  ? 'rgba(15, 23, 42, 0.55)'
                                  : isSelected
                                  ? 'linear-gradient(135deg, rgba(168, 85, 247, 0.38), rgba(124, 58, 237, 0.25))'
                                  : 'rgba(15, 23, 42, 0.72)',
                                border: alreadyLinked
                                  ? '1px dashed rgba(148, 163, 184, 0.35)'
                                  : isSelected
                                  ? '2px solid #d8b4fe'
                                  : '1px solid rgba(148, 163, 184, 0.24)',
                                color: alreadyLinked ? '#64748b' : '#e2e8f0',
                                cursor: alreadyLinked ? 'not-allowed' : 'pointer',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 2,
                              }}
                            >
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                                <span style={{ fontSize: 10, fontWeight: 800, color: alreadyLinked ? '#64748b' : '#38bdf8' }}>
                                  📍 {loc.district}
                                </span>
                                {alreadyLinked ? (
                                  <span style={{ fontSize: 10, color: '#4ade80', fontWeight: 800 }}>✓ 已連接</span>
                                ) : isSelected ? (
                                  <span style={{ fontSize: 10, color: '#fde047', fontWeight: 900 }}>● 已選擇</span>
                                ) : null}
                              </div>
                              <div style={{ fontSize: 12, fontWeight: 800, lineHeight: 1.3 }}>{loc.name}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <button
                  disabled={gameState.portalCores <= 0 || !portalTo || portalFrom === portalTo || portalAlreadyExists}
                  onClick={handleBuildPortal}
                  style={{
                    width: '100%',
                    padding: '11px 16px',
                    borderRadius: 999,
                    background:
                      gameState.portalCores > 0 && portalTo && portalFrom !== portalTo && !portalAlreadyExists
                        ? 'linear-gradient(135deg, #c084fc, #7c3aed)'
                        : 'rgba(71, 85, 105, 0.5)',
                    color: '#fff',
                    fontSize: 14,
                    fontWeight: 900,
                    cursor:
                      gameState.portalCores > 0 && portalTo && portalFrom !== portalTo && !portalAlreadyExists
                        ? 'pointer'
                        : 'not-allowed',
                  }}
                >
                  {gameState.portalCores <= 0
                    ? '需要 1 顆「🌀 黑金任意門核心」才能建造'
                    : !portalTo || portalFrom === portalTo
                    ? '請先點選一個目的地'
                    : portalAlreadyExists
                    ? '目前位置與此目的地已經建有永久任意門'
                    : `🌀 消耗 1 顆核心，永久建立【${currentLocationNode?.name}】↔【${MAP_NODE_MAP[portalTo]?.name}】任意門`}
                </button>
              </div>

              {/* Existing Permanent Portals List */}
              <div>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#cbd5e1', marginBottom: 8 }}>
                  已建立的永久任意門（共 {gameState.permanentPortals.length} 座・不可刪除）
                </div>
                {gameState.permanentPortals.length === 0 ? (
                  <div style={{ fontSize: 12, color: '#64748b', padding: 12, background: 'rgba(15,23,42,0.5)', borderRadius: 10 }}>
                    尚未建立任何任意門。去 3D 礦坑多挖幾顆紫色「🌀 折光界石」或打怪收集吧！
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {gameState.permanentPortals.map((p) => {
                      const canWarpNow =
                        p.fromNodeId === gameState.currentNodeId || p.toNodeId === gameState.currentNodeId;
                      const warpTargetId =
                        p.fromNodeId === gameState.currentNodeId ? p.toNodeId : p.fromNodeId;
                      return (
                        <div
                          key={p.id}
                          style={{
                            padding: '10px 14px',
                            borderRadius: 12,
                            background: canWarpNow ? 'rgba(126, 34, 206, 0.35)' : 'rgba(88, 28, 135, 0.25)',
                            border: `1px solid ${canWarpNow ? '#e879f9' : '#c084fc'}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: 10,
                            fontSize: 13,
                            fontWeight: 800,
                          }}
                        >
                          <span>
                            🌀 {MAP_NODE_MAP[p.fromNodeId]?.name} ↔ {MAP_NODE_MAP[p.toNodeId]?.name}
                          </span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontSize: 11, color: '#86efac', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                              <Lock size={12} /> 永久鎖定・免費 ($0)
                            </span>
                            {canWarpNow && onUsePortal && (
                              <button
                                onClick={() => {
                                  sound.playPortalWarp();
                                  onUsePortal(warpTargetId);
                                }}
                                style={{
                                  padding: '5px 12px',
                                  borderRadius: 999,
                                  background: 'linear-gradient(135deg, #c084fc, #7c3aed)',
                                  color: '#fff',
                                  fontSize: 12,
                                  fontWeight: 900,
                                }}
                              >
                                🌀 立即瞬移至 {MAP_NODE_MAP[warpTargetId]?.name?.split('・')[0]}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}

          {/* TAB 2: CRAFTABLE WEAPONS */}
          {tab === 'weapons' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 12 }}>
              {WEAPONS.map((w) => {
                const owned = gameState.unlockedWeapons.includes(w.id);
                const equipped = gameState.equippedWeapon === w.id;
                const canCraft = w.recipe ? hasEnoughMaterials(w.recipe) : false;

                return (
                  <div
                    key={w.id}
                    style={{
                      padding: 15,
                      borderRadius: 14,
                      background: equipped
                        ? `linear-gradient(145deg, ${w.color}28, rgba(15, 23, 42, 0.94))`
                        : 'rgba(30, 41, 59, 0.72)',
                      border: `1.5px solid ${equipped ? w.color : 'rgba(148,163,184,0.22)'}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontSize: 28 }}>{w.icon}</span>
                        <div>
                          <div style={{ fontSize: 15, fontWeight: 900, color: '#fff' }}>{w.name}</div>
                          <div style={{ fontSize: 12, color: w.color, fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
                            ATK {w.attack}｜暴擊 {Math.round(w.critChance * 100)}%
                          </div>
                        </div>
                      </div>
                      {equipped && (
                        <span style={{ fontSize: 11, padding: '3px 9px', borderRadius: 999, background: '#16a34a', color: '#fff', fontWeight: 800 }}>
                          裝備中
                        </span>
                      )}
                    </div>

                    <p style={{ fontSize: 12, color: '#cbd5e1', lineHeight: 1.5 }}>{w.specialEffect}</p>
                    {!owned && w.recipe && renderRecipePills(w.recipe)}

                    <div style={{ marginTop: 'auto', paddingTop: 6, display: 'flex', justifyContent: 'flex-end' }}>
                      {owned ? (
                        <button
                          disabled={equipped}
                          onClick={() => {
                            sound.playClick();
                            onEquipWeapon(w.id);
                            setNotice(`⚔️ 已裝備【${w.icon} ${w.name}】（攻擊力 ${w.attack}）！`);
                          }}
                          style={{
                            padding: '8px 16px',
                            borderRadius: 999,
                            background: equipped ? 'rgba(71,85,105,0.5)' : '#1a73e8',
                            color: '#fff',
                            fontSize: 12,
                            fontWeight: 800,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                          }}
                        >
                          {equipped ? <Check size={14} /> : <Sword size={14} />}
                          <span>{equipped ? '已裝備' : '裝備此武器'}</span>
                        </button>
                      ) : (
                        <button
                          disabled={!canCraft}
                          onClick={() => {
                            sound.playCraftSuccess();
                            onCraftWeapon(w.id);
                            setNotice(`🔥 成功鍛造並裝備【${w.icon} ${w.name}】！快去挑戰各區怪物吧！`);
                          }}
                          style={{
                            padding: '8px 16px',
                            borderRadius: 999,
                            background: canCraft
                              ? 'linear-gradient(135deg, #f59e0b, #ea580c)'
                              : 'rgba(71, 85, 105, 0.5)',
                            color: '#fff',
                            fontSize: 12,
                            fontWeight: 900,
                            opacity: canCraft ? 1 : 0.55,
                            cursor: canCraft ? 'pointer' : 'not-allowed',
                          }}
                        >
                          🔨 鍛造合成
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 3: SPECIAL ORE COMBO UPGRADES */}
          {tab === 'combos' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {/* Turbo Pickaxe */}
              <div
                style={{
                  padding: 16,
                  borderRadius: 14,
                  background: 'rgba(30, 41, 59, 0.78)',
                  border: `1.5px solid ${gameState.hasTurboPickaxe ? '#38bdf8' : 'rgba(148,163,184,0.24)'}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div style={{ flex: '1 1 320px' }}>
                  <div style={{ fontSize: 15, fontWeight: 900, color: '#38bdf8' }}>
                    ⛏️ 超合金雷鳴十字鎬 {gameState.hasTurboPickaxe ? '（已擁有 ✓）' : ''}
                  </div>
                  <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 3 }}>
                    雷鳴磁鐵礦＋精煉黑鋼砂組合：3D 礦坑內挖礦速度翻倍，普通砂岩與煤礦一擊即碎！
                  </div>
                  {!gameState.hasTurboPickaxe && renderRecipePills(TURBO_PICKAXE_RECIPE)}
                </div>
                <button
                  disabled={gameState.hasTurboPickaxe || !hasEnoughMaterials(TURBO_PICKAXE_RECIPE)}
                  onClick={() => {
                    sound.playCraftSuccess();
                    onCraftTurboPickaxe();
                    setNotice('⚡ 合成【超合金雷鳴十字鎬】！現在進 3D 礦坑挖礦快如閃電！');
                  }}
                  style={{
                    padding: '9px 18px',
                    borderRadius: 999,
                    background:
                      !gameState.hasTurboPickaxe && hasEnoughMaterials(TURBO_PICKAXE_RECIPE)
                        ? '#0284c7'
                        : 'rgba(71,85,105,0.5)',
                    color: '#fff',
                    fontSize: 13,
                    fontWeight: 800,
                  }}
                >
                  {gameState.hasTurboPickaxe ? '已裝備強化' : '合成強化鎬'}
                </button>
              </div>

              {/* Jade Healing Potion */}
              <div
                style={{
                  padding: 16,
                  borderRadius: 14,
                  background: 'rgba(30, 41, 59, 0.78)',
                  border: '1.5px solid rgba(16, 185, 129, 0.4)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div style={{ flex: '1 1 320px' }}>
                  <div style={{ fontSize: 15, fontWeight: 900, color: '#34d399' }}>
                    💚 海藍玉生命藥水（目前持有：{gameState.potionsCount} 瓶）
                  </div>
                  <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 3 }}>
                    基隆海藍玉＋生煤淬鍊：打怪戰鬥中可回復 +70 HP，探索強敵必備！
                  </div>
                  {renderRecipePills(JADE_POTION_RECIPE)}
                </div>
                <button
                  disabled={!hasEnoughMaterials(JADE_POTION_RECIPE)}
                  onClick={() => {
                    sound.playCraftSuccess();
                    onCraftPotion();
                    setNotice('💚 成功合成 1 瓶「海藍玉生命藥水」！');
                  }}
                  style={{
                    padding: '9px 18px',
                    borderRadius: 999,
                    background: hasEnoughMaterials(JADE_POTION_RECIPE) ? '#16a34a' : 'rgba(71,85,105,0.5)',
                    color: '#fff',
                    fontSize: 13,
                    fontWeight: 800,
                  }}
                >
                  調製 1 瓶藥水
                </button>
              </div>

              {/* Jade Amulet */}
              <div
                style={{
                  padding: 16,
                  borderRadius: 14,
                  background: 'rgba(30, 41, 59, 0.78)',
                  border: `1.5px solid ${gameState.hasJadeAmulet ? '#10b981' : 'rgba(148,163,184,0.24)'}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div style={{ flex: '1 1 320px' }}>
                  <div style={{ fontSize: 15, fontWeight: 900, color: '#6ee7b7', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Shield size={16} /> 基隆海藍玉護符 {gameState.hasJadeAmulet ? '（已配戴 ✓）' : ''}
                  </div>
                  <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 3 }}>
                    永久提升探險者最大生命值至 160 HP 並立即補滿血量，同時提高 3D 礦坑特殊礦生成率！
                  </div>
                  {!gameState.hasJadeAmulet && renderRecipePills(JADE_AMULET_RECIPE)}
                </div>
                <button
                  disabled={gameState.hasJadeAmulet || !hasEnoughMaterials(JADE_AMULET_RECIPE)}
                  onClick={() => {
                    sound.playCraftSuccess();
                    onCraftJadeAmulet();
                    setNotice('🛡️ 已配戴【基隆海藍玉護符】！最大 HP 永久提升至 160！');
                  }}
                  style={{
                    padding: '9px 18px',
                    borderRadius: 999,
                    background:
                      !gameState.hasJadeAmulet && hasEnoughMaterials(JADE_AMULET_RECIPE)
                        ? '#059669'
                        : 'rgba(71,85,105,0.5)',
                    color: '#fff',
                    fontSize: 13,
                    fontWeight: 800,
                  }}
                >
                  {gameState.hasJadeAmulet ? '已永久生效' : '合成海藍護符'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

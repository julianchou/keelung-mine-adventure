import React from 'react';
import { Coins, Heart } from 'lucide-react';
import { WEAPON_MAP } from '../data/craftingAndMonsters';
import { getTotalCoalCount } from '../data/economy';
import { GameSaveState } from '../types/game';
import { sound } from '../utils/sound';

interface ExplorerStatusBarProps {
  gameState: GameSaveState;
  compact?: boolean;
  onOpenFoodShop?: () => void;
  onOpenTradingPost?: () => void;
  onOpenCrafting?: () => void;
}

export const ExplorerStatusBar: React.FC<ExplorerStatusBarProps> = ({
  gameState,
  compact = false,
  onOpenFoodShop,
  onOpenTradingPost,
  onOpenCrafting,
}) => {
  const hpPct = Math.max(0, Math.min(100, (gameState.hp / Math.max(1, gameState.maxHp)) * 100));
  const hpColor =
    hpPct < 35 ? '#ef4444' : hpPct < 65 ? '#f59e0b' : '#22c55e';

  const totalFoodCount = Object.values(gameState.foodInventory).reduce((s, n) => s + (n || 0), 0);
  const totalCoalCount = getTotalCoalCount(gameState.coalInventory);
  const totalSpecialOreCount = Object.values(gameState.specialOres).reduce((s, n) => s + (n || 0), 0);
  const weapon = WEAPON_MAP[gameState.equippedWeapon];

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: compact ? 6 : 8,
        flexWrap: 'wrap',
        justifyContent: 'flex-end',
      }}
    >
      {/* 1. HP Bar + Stored Healing Food */}
      <button
        type="button"
        onClick={() => {
          if (!onOpenFoodShop) return;
          sound.playClick();
          onOpenFoodShop();
        }}
        title="探險者生命值與隨身食物（點擊補血或購買基隆美食）"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: compact ? 6 : 8,
          background: 'rgba(15, 23, 42, 0.94)',
          border: `1.5px solid ${hpPct < 35 ? '#ef4444' : '#f87171'}`,
          padding: compact ? '5px 10px' : '6px 12px',
          borderRadius: 999,
          boxShadow: '0 4px 14px rgba(0,0,0,0.32)',
          fontSize: compact ? 11 : 12,
          fontWeight: 800,
          cursor: onOpenFoodShop ? 'pointer' : 'default',
          backdropFilter: 'blur(8px)',
        }}
      >
        <Heart size={compact ? 13 : 14} color="#ef4444" fill="#ef4444" />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: compact ? 10 : 11, color: '#fecaca', lineHeight: 1 }}>
            HP {gameState.hp}/{gameState.maxHp}
          </span>
          <div style={{ width: compact ? 52 : 64, height: 5, borderRadius: 99, background: 'rgba(255,255,255,0.18)', overflow: 'hidden' }}>
            <div
              style={{
                width: `${hpPct}%`,
                height: '100%',
                background: hpColor,
                transition: 'width 0.25s ease',
              }}
            />
          </div>
        </div>
        <span style={{ color: '#fde68a', fontSize: compact ? 10 : 11, fontWeight: 800, whiteSpace: 'nowrap' }}>
          🎒 食物/補血 ({totalFoodCount})
        </span>
      </button>

      {/* 2. Money + Coal & Special Ores */}
      <button
        type="button"
        onClick={() => {
          if (!onOpenTradingPost) return;
          sound.playClick();
          onOpenTradingPost();
        }}
        title="目前持有金錢、煤炭與特殊礦石（回基隆火車站可賣煤換錢）"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: compact ? 6 : 8,
          background: 'linear-gradient(135deg, rgba(20, 83, 45, 0.94), rgba(15, 23, 42, 0.94))',
          border: '1.5px solid #4ade80',
          padding: compact ? '5px 10px' : '7px 13px',
          borderRadius: 999,
          boxShadow: '0 4px 14px rgba(0,0,0,0.32)',
          fontSize: compact ? 11 : 12,
          fontWeight: 800,
          cursor: onOpenTradingPost ? 'pointer' : 'default',
          backdropFilter: 'blur(8px)',
        }}
      >
        <Coins size={compact ? 13 : 15} color="#4ade80" />
        <span style={{ fontFamily: 'var(--font-mono)', color: '#86efac', whiteSpace: 'nowrap' }}>
          NT$ {gameState.money.toLocaleString()}
        </span>
        <span style={{ opacity: 0.4 }}>|</span>
        <span style={{ color: '#fde68a', whiteSpace: 'nowrap' }}>🪨 {totalCoalCount}</span>
        {totalSpecialOreCount > 0 && (
          <span style={{ color: '#d8b4fe', whiteSpace: 'nowrap' }}>💎 {totalSpecialOreCount}</span>
        )}
      </button>

      {/* 3. Current Equipped Combat & Mining Gear */}
      <button
        type="button"
        onClick={() => {
          if (!onOpenCrafting) return;
          sound.playClick();
          onOpenCrafting();
        }}
        title="目前裝備（武器、十字鎬、護符與藥水；點擊開啟合成工坊更換或鍛造）"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: compact ? 5 : 7,
          background: 'rgba(15, 23, 42, 0.94)',
          border: '1.5px solid #f59e0b',
          padding: compact ? '5px 10px' : '6px 12px',
          borderRadius: 999,
          boxShadow: '0 4px 14px rgba(0,0,0,0.32)',
          fontSize: compact ? 11 : 12,
          fontWeight: 800,
          color: '#fff',
          cursor: onOpenCrafting ? 'pointer' : 'default',
          backdropFilter: 'blur(8px)',
          whiteSpace: 'nowrap',
        }}
      >
        <span style={{ color: '#fde68a' }}>
          {weapon.icon} {weapon.name}
        </span>
        <span
          style={{
            fontSize: 10,
            fontFamily: 'var(--font-mono)',
            padding: '1px 6px',
            borderRadius: 999,
            background: 'rgba(245, 158, 11, 0.22)',
            color: '#fbbf24',
          }}
        >
          ATK {weapon.attack}
        </span>
        <span style={{ opacity: 0.35 }}>|</span>
        <span style={{ color: gameState.hasTurboPickaxe ? '#38bdf8' : '#cbd5e1', fontSize: 11 }}>
          {gameState.hasTurboPickaxe ? '⚡超合金鎬' : '⛏️基礎鎬'}
        </span>
        {gameState.hasJadeAmulet && (
          <span style={{ color: '#34d399', fontSize: 11 }} title="基隆海藍玉護符（Max HP 160）">
            🛡️護符
          </span>
        )}
        {gameState.potionsCount > 0 && (
          <span style={{ color: '#4ade80', fontSize: 11 }} title="海藍玉生命藥水">
            💚x{gameState.potionsCount}
          </span>
        )}
      </button>
    </div>
  );
};

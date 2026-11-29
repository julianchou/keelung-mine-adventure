import React, { useState } from 'react';
import { Coins, Heart, ShoppingBag, Sparkles, UtensilsCrossed, X } from 'lucide-react';
import { KEELUNG_FOODS } from '../data/craftingAndMonsters';
import { FoodItemId } from '../types/game';
import { sound } from '../utils/sound';

interface FoodShopModalProps {
  money: number;
  hp: number;
  maxHp: number;
  foodInventory: Record<FoodItemId, number>;
  onBuyFood: (foodId: FoodItemId) => void;
  onEatFood: (foodId: FoodItemId) => void;
  onClose: () => void;
}

export const FoodShopModal: React.FC<FoodShopModalProps> = ({
  money,
  hp,
  maxHp,
  foodInventory,
  onBuyFood,
  onEatFood,
  onClose,
}) => {
  const [notice, setNotice] = useState<string | null>(null);

  const hpPercent = Math.max(0, Math.min(100, Math.round((hp / maxHp) * 100)));

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="panel-card"
        style={{ width: 'min(760px, 100%)', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 22px',
            background: 'linear-gradient(135deg, rgba(234, 88, 12, 0.34), rgba(22, 163, 74, 0.24))',
            borderBottom: '1px solid rgba(148,163,184,0.22)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #f97316, #dc2626)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ShoppingBag size={22} color="#fff" />
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 900 }}>基隆廟口補給商店（補血美食）</div>
              <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 2 }}>
                用金錢購買基隆在地美食囤入背包，平時或打怪失血時都能隨時食用補血！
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

        {/* Player HP Bar & Wallet Status */}
        <div
          style={{
            padding: '12px 22px',
            background: 'rgba(15, 23, 42, 0.84)',
            borderBottom: '1px solid rgba(148,163,184,0.16)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ flex: '1 1 240px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 800, marginBottom: 4 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#fca5a5' }}>
                <Heart size={14} color="#ef4444" fill="#ef4444" /> 探險者生命值 (HP)
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', color: hp < maxHp * 0.35 ? '#f87171' : '#86efac' }}>
                {hp} / {maxHp} ({hpPercent}%)
              </span>
            </div>
            <div style={{ height: 9, borderRadius: 999, background: 'rgba(255,255,255,0.14)', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${hpPercent}%`,
                  height: '100%',
                  background: hp < maxHp * 0.35 ? '#ef4444' : hp < maxHp * 0.65 ? '#f59e0b' : '#22c55e',
                  transition: 'width 0.25s ease',
                }}
              />
            </div>
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '7px 14px',
              borderRadius: 999,
              background: 'rgba(22, 163, 74, 0.18)',
              border: '1px solid #4ade80',
              fontFamily: 'var(--font-mono)',
              fontSize: 15,
              fontWeight: 900,
              color: '#86efac',
            }}
          >
            <Coins size={16} /> NT$ {money.toLocaleString()}
          </div>
        </div>

        {/* Food Grid */}
        <div style={{ padding: 20, overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Dedicated Stored Food Backpack Section — Eat Anytime! */}
          <div
            style={{
              padding: '12px 14px',
              borderRadius: 14,
              background: 'rgba(22, 163, 74, 0.14)',
              border: '1.5px solid rgba(74, 222, 128, 0.45)',
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 900, color: '#86efac', marginBottom: 8 }}>
              🎒 我的隨身補血食物背包（隨時點擊立即補血！）
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {KEELUNG_FOODS.filter((f) => (foodInventory[f.id] || 0) > 0).length === 0 ? (
                <span style={{ fontSize: 12, color: '#94a3b8' }}>
                  背包裡目前沒有食物，請在下方購買儲存！
                </span>
              ) : (
                KEELUNG_FOODS.filter((f) => (foodInventory[f.id] || 0) > 0).map((food) => (
                  <button
                    key={food.id}
                    disabled={hp >= maxHp}
                    onClick={() => {
                      sound.playClueUnlock();
                      onEatFood(food.id);
                      setNotice(`😋 享用了「${food.icon} ${food.name}」，回復 +${food.healHp} HP！`);
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '8px 14px',
                      borderRadius: 999,
                      background: hp < maxHp ? '#16a34a' : 'rgba(51, 65, 85, 0.7)',
                      color: '#fff',
                      fontSize: 12,
                      fontWeight: 900,
                      cursor: hp < maxHp ? 'pointer' : 'not-allowed',
                    }}
                  >
                    <span>{food.icon}</span>
                    <span>
                      {food.name} (剩 {foodInventory[food.id]} 份) → {hp >= maxHp ? '已滿血' : `點擊補 +${food.healHp} HP`}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>

          {notice && (
            <div
              style={{
                padding: '9px 14px',
                borderRadius: 12,
                background: 'rgba(22, 163, 74, 0.2)',
                border: '1px solid #4ade80',
                color: '#bbf7d0',
                fontSize: 13,
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                gap: 7,
              }}
            >
              <Sparkles size={15} /> {notice}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 12 }}>
            {KEELUNG_FOODS.map((food) => {
              const owned = foodInventory[food.id] || 0;
              const canAfford = money >= food.price;
              const canEat = owned > 0 && hp < maxHp;

              return (
                <div
                  key={food.id}
                  style={{
                    padding: 15,
                    borderRadius: 14,
                    background: 'rgba(30, 41, 59, 0.78)',
                    border: `1.5px solid ${owned > 0 ? '#f59e0b' : 'rgba(148,163,184,0.22)'}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 32 }}>{food.icon}</span>
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 900, color: '#fff' }}>{food.name}</div>
                        <div style={{ fontSize: 11, color: '#fbbf24', fontWeight: 700 }}>{food.origin}</div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 13, fontWeight: 900, color: '#4ade80' }}>
                        ❤️ +{food.healHp} HP
                      </div>
                      <div style={{ fontSize: 11, color: '#cbd5e1', marginTop: 2 }}>
                        背包持有：{owned} 份
                      </div>
                    </div>
                  </div>

                  <p style={{ fontSize: 12, color: '#cbd5e1', lineHeight: 1.5 }}>{food.description}</p>

                  <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 4 }}>
                    <button
                      disabled={!canAfford}
                      onClick={() => {
                        sound.playCoinSell();
                        onBuyFood(food.id);
                        setNotice(`🛍️ 購買 1 份「${food.icon} ${food.name}」（-NT$ ${food.price}）！`);
                      }}
                      style={{
                        flex: 1,
                        padding: '8px 12px',
                        borderRadius: 999,
                        background: canAfford ? 'linear-gradient(135deg, #f59e0b, #ea580c)' : 'rgba(71,85,105,0.5)',
                        color: '#fff',
                        fontSize: 12,
                        fontWeight: 900,
                        opacity: canAfford ? 1 : 0.55,
                        cursor: canAfford ? 'pointer' : 'not-allowed',
                      }}
                    >
                      💰 購買 (NT$ {food.price})
                    </button>

                    <button
                      disabled={!canEat}
                      onClick={() => {
                        sound.playClueUnlock();
                        onEatFood(food.id);
                        setNotice(`😋 享用了「${food.icon} ${food.name}」，回復 +${food.healHp} HP！`);
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 5,
                        padding: '8px 13px',
                        borderRadius: 999,
                        background: canEat ? '#16a34a' : 'rgba(71,85,105,0.45)',
                        color: '#fff',
                        fontSize: 12,
                        fontWeight: 800,
                        opacity: canEat ? 1 : 0.5,
                        cursor: canEat ? 'pointer' : 'not-allowed',
                      }}
                    >
                      <UtensilsCrossed size={13} />
                      <span>{hp >= maxHp ? '滿血' : '食用'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

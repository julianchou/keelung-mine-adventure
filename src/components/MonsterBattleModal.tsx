import React, { useState } from 'react';
import { Flame, Heart, Shield, ShieldAlert, Sparkles, Sword, Zap } from 'lucide-react';
import { KEELUNG_FOODS, SPECIAL_ORE_MAP, WEAPON_MAP } from '../data/craftingAndMonsters';
import { FoodItemId, SpecialOreId, WeaponId, ZoneMonsterDefinition } from '../types/game';
import { sound } from '../utils/sound';

interface MonsterBattleModalProps {
  monster: ZoneMonsterDefinition;
  playerHp: number;
  playerMaxHp: number;
  equippedWeaponId: WeaponId;
  potionsCount: number;
  foodInventory: Record<FoodItemId, number>;
  onUpdatePlayerHp: (nextHp: number) => void;
  onUsePotion: () => void;
  onEatFood: (foodId: FoodItemId) => void;
  onVictory: (rewardMoney: number, droppedOres: SpecialOreId[]) => void;
  onDefeat: () => void;
  onFlee: () => void;
}

export const MonsterBattleModal: React.FC<MonsterBattleModalProps> = ({
  monster,
  playerHp,
  playerMaxHp,
  equippedWeaponId,
  potionsCount,
  foodInventory,
  onUpdatePlayerHp,
  onUsePotion,
  onEatFood,
  onVictory,
  onDefeat,
  onFlee,
}) => {
  const weapon = WEAPON_MAP[equippedWeaponId];
  const [monsterHp, setMonsterHp] = useState(monster.maxHp);
  const [hp, setHp] = useState(playerHp);
  const [heavyCooldown, setHeavyCooldown] = useState(0);
  const [busy, setBusy] = useState(false);
  const [monsterShake, setMonsterShake] = useState(false);
  const [playerHitFlash, setPlayerHitFlash] = useState<number | null>(null);
  const [battleLog, setBattleLog] = useState<string[]>([
    `⚠️ 遭遇【Lv.${monster.level} ${monster.name}】（防禦 ${monster.defense}・攻擊 ${monster.attack - monster.attackVariance}~${monster.attack + monster.attackVariance}）！`,
  ]);
  const [result, setResult] = useState<{
    outcome: 'victory' | 'defeat';
    droppedOres: SpecialOreId[];
    earnedMoney: number;
  } | null>(null);

  const pushLog = (line: string) => setBattleLog((prev) => [line, ...prev].slice(0, 5));

  const triggerMonsterTurn = (currentHp: number) => {
    window.setTimeout(() => {
      const variance = Math.floor(Math.random() * (monster.attackVariance * 2 + 1)) - monster.attackVariance;
      const dmg = Math.max(4, monster.attack + variance);
      const nextHp = Math.max(0, currentHp - dmg);
      setHp(nextHp);
      onUpdatePlayerHp(nextHp);
      setPlayerHitFlash(dmg);
      window.setTimeout(() => setPlayerHitFlash(null), 480);
      sound.playBlockBreak();
      pushLog(`💢 Lv.${monster.level} ${monster.name} 攻擊！你失去 ${dmg} 點生命值（剩餘 ${nextHp}/${playerMaxHp} HP）！`);

      if (nextHp <= 0) {
        setResult({ outcome: 'defeat', droppedOres: [], earnedMoney: 0 });
        onDefeat();
      }
      setBusy(false);
    }, 480);
  };

  const handlePlayerAttack = (isHeavy: boolean) => {
    if (busy || result) return;
    setBusy(true);
    sound.playSwordSlash(isHeavy);

    const isCrit = Math.random() < weapon.critChance + (isHeavy ? 0.15 : 0);
    const mult = (isHeavy ? 1.55 : 1.0) * (isCrit ? 1.45 : 1.0);
    const variance = 0.92 + Math.random() * 0.18;
    const rawDamage = Math.round(weapon.attack * mult * variance);

    // Higher-level monsters reduce incoming damage based on their defense (critical hits pierce 60% of defense!)
    const mitigated = isCrit ? Math.floor(monster.defense * 0.4) : monster.defense;
    const dmg = Math.max(4, rawDamage - mitigated);

    const nextMonsterHp = Math.max(0, monsterHp - dmg);
    setMonsterHp(nextMonsterHp);
    setMonsterShake(true);
    window.setTimeout(() => setMonsterShake(false), 260);

    if (isHeavy) {
      setHeavyCooldown(2);
    } else if (heavyCooldown > 0) {
      setHeavyCooldown((c) => Math.max(0, c - 1));
    }

    const defNote = mitigated > 0 ? `（Lv.${monster.level} 防禦抵擋 ${mitigated} 點）` : '';
    pushLog(
      `${weapon.icon} 「${isHeavy ? '蓄力重擊' : weapon.name}」造成 ${dmg} 點傷害${
        isCrit ? ' 💥暴擊破防！' : ''
      }${defNote}`
    );

    if (nextMonsterHp <= 0) {
      const dropCount = monster.level >= 5 ? 2 : Math.random() > 0.45 ? 2 : 1;
      const dropped: SpecialOreId[] = [];
      for (let i = 0; i < dropCount; i++) {
        const pick = monster.drops[Math.floor(Math.random() * monster.drops.length)];
        dropped.push(pick);
      }
      const earnedMoney = monster.dropsMoney ? monster.rewardMoney : 0;
      sound.playMissionComplete();
      setResult({ outcome: 'victory', droppedOres: dropped, earnedMoney });
      onVictory(earnedMoney, dropped);
      setBusy(false);
      return;
    }

    triggerMonsterTurn(hp);
  };

  const handleDrinkPotion = () => {
    if (busy || result || potionsCount <= 0 || hp >= playerMaxHp) return;
    setBusy(true);
    sound.playClueUnlock();
    onUsePotion();
    const healed = Math.min(playerMaxHp, hp + 70);
    setHp(healed);
    onUpdatePlayerHp(healed);
    pushLog(`💚 飲用海藍玉生命藥水，回復 +70 HP（目前 ${healed}/${playerMaxHp}）！`);
    triggerMonsterTurn(healed);
  };

  const handleEatBattleFood = (foodId: FoodItemId, name: string, icon: string, healHp: number) => {
    if (busy || result || (foodInventory[foodId] || 0) <= 0 || hp >= playerMaxHp) return;
    setBusy(true);
    sound.playClueUnlock();
    onEatFood(foodId);
    const healed = Math.min(playerMaxHp, hp + healHp);
    setHp(healed);
    onUpdatePlayerHp(healed);
    pushLog(`😋 戰鬥中享用「${icon} ${name}」，回復 +${healHp} HP（目前 ${healed}/${playerMaxHp}）！`);
    triggerMonsterTurn(healed);
  };

  const ownedFoods = KEELUNG_FOODS.filter((f) => (foodInventory[f.id] || 0) > 0);

  return (
    <div className="modal-backdrop">
      <div
        className="panel-card"
        style={{
          width: 'min(650px, 100%)',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          border: `2px solid ${playerHitFlash ? '#ef4444' : monster.color}`,
          boxShadow: playerHitFlash ? '0 0 36px rgba(239, 68, 68, 0.7)' : undefined,
          transition: 'border-color 0.15s ease',
        }}
      >
        {/* Battle Arena Header */}
        <div
          style={{
            padding: '18px 22px',
            background: `radial-gradient(circle at 50% 25%, ${monster.color}44 0%, #0b111c 80%)`,
            textAlign: 'center',
            position: 'relative',
          }}
        >
          {/* Red Damage Vignette Flash when Player Takes Damage */}
          {playerHitFlash !== null && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(239, 68, 68, 0.28)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'none',
                zIndex: 10,
              }}
            >
              <span
                style={{
                  fontSize: 34,
                  fontWeight: 900,
                  color: '#fecaca',
                  textShadow: '0 4px 16px #7f1d1d',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                -{playerHitFlash} HP!
              </span>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '3px 11px',
                borderRadius: 999,
                background: monster.color,
                color: '#fff',
                fontSize: 12,
                fontWeight: 900,
              }}
            >
              <ShieldAlert size={13} /> Lv.{monster.level}
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '3px 10px',
                borderRadius: 999,
                background: 'rgba(0,0,0,0.52)',
                border: '1px solid rgba(148,163,184,0.4)',
                color: '#e2e8f0',
                fontSize: 11,
                fontWeight: 800,
              }}
            >
              <Shield size={12} color="#93c5fd" /> 防禦 DEF {monster.defense}
            </span>
            <span
              style={{
                padding: '3px 10px',
                borderRadius: 999,
                background: monster.dropsMoney ? 'rgba(22, 163, 74, 0.28)' : 'rgba(71, 85, 105, 0.55)',
                border: `1px solid ${monster.dropsMoney ? '#4ade80' : '#94a3b8'}`,
                color: monster.dropsMoney ? '#bbf7d0' : '#cbd5e1',
                fontSize: 11,
                fontWeight: 800,
              }}
            >
              {monster.dropsMoney ? `💰 掉落金錢 NT$ ${monster.rewardMoney}` : '🚫 不掉金錢（專掉礦石）'}
            </span>
          </div>

          <div
            style={{
              fontSize: 74,
              lineHeight: 1.05,
              margin: '4px 0',
              filter: `drop-shadow(0 0 24px ${monster.color}aa)`,
              transform: monsterShake ? 'translateX(12px) scale(0.92)' : 'scale(1)',
              transition: 'transform 0.12s ease',
            }}
          >
            {monster.emoji}
          </div>

          <h2 style={{ fontSize: 21, fontWeight: 900, marginBottom: 4 }}>{monster.name}</h2>
          <p style={{ fontSize: 12, color: '#cbd5e1', marginBottom: 12 }}>{monster.description}</p>

          {/* Monster HP Bar */}
          <div style={{ maxWidth: 400, margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 800, marginBottom: 4 }}>
              <span>怪物血條</span>
              <span style={{ fontFamily: 'var(--font-mono)', color: '#fca5a5' }}>
                {monsterHp} / {monster.maxHp}
              </span>
            </div>
            <div style={{ height: 10, borderRadius: 999, background: 'rgba(255,255,255,0.14)', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${(monsterHp / monster.maxHp) * 100}%`,
                  height: '100%',
                  background: `linear-gradient(90deg, #ef4444, ${monster.color})`,
                  transition: 'width 0.25s ease',
                }}
              />
            </div>
          </div>
        </div>

        {/* Combat Body */}
        <div style={{ padding: 18, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Player HP Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '10px 14px',
              borderRadius: 12,
              background: playerHitFlash ? 'rgba(127, 29, 29, 0.7)' : 'rgba(30, 41, 59, 0.82)',
              border: `1.5px solid ${hp < playerMaxHp * 0.35 ? '#ef4444' : 'rgba(148,163,184,0.28)'}`,
              flexWrap: 'wrap',
              transition: 'background 0.2s ease',
            }}
          >
            <div style={{ flex: '1 1 220px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 800, marginBottom: 4 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Heart size={14} color="#ef4444" fill="#ef4444" /> 探險者血條
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', color: hp < playerMaxHp * 0.35 ? '#fca5a5' : '#86efac' }}>
                  {hp} / {playerMaxHp} HP
                </span>
              </div>
              <div style={{ height: 9, borderRadius: 999, background: 'rgba(255,255,255,0.14)', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${(hp / playerMaxHp) * 100}%`,
                    height: '100%',
                    background: hp < playerMaxHp * 0.35 ? '#ef4444' : hp < playerMaxHp * 0.65 ? '#f59e0b' : '#22c55e',
                    transition: 'width 0.25s ease',
                  }}
                />
              </div>
            </div>

            <div style={{ fontSize: 12, fontWeight: 800, color: '#fde68a' }}>
              {weapon.icon} {weapon.name} (ATK {weapon.attack})
            </div>
          </div>

          {/* Battle Log */}
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 12,
              background: 'rgba(9, 14, 24, 0.85)',
              border: '1px solid rgba(148,163,184,0.18)',
              minHeight: 76,
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
              fontSize: 12,
            }}
          >
            {battleLog.map((line, i) => (
              <div key={i} style={{ color: i === 0 ? '#f8fafc' : '#94a3b8', fontWeight: i === 0 ? 700 : 400 }}>
                {line}
              </div>
            ))}
          </div>

          {result ? (
            <div
              style={{
                padding: 16,
                borderRadius: 14,
                background:
                  result.outcome === 'victory' ? 'rgba(22, 163, 74, 0.2)' : 'rgba(239, 68, 68, 0.18)',
                border: `1.5px solid ${result.outcome === 'victory' ? '#4ade80' : '#f87171'}`,
                textAlign: 'center',
              }}
            >
              {result.outcome === 'victory' ? (
                <>
                  <div style={{ fontSize: 18, fontWeight: 900, color: '#86efac', marginBottom: 8 }}>
                    <Sparkles size={18} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 6 }} />
                    討伐 Lv.{monster.level} {monster.name} 成功！
                  </div>
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
                    {result.earnedMoney > 0 ? (
                      <span style={{ padding: '4px 12px', borderRadius: 999, background: '#15803d', color: '#fff', fontSize: 13, fontWeight: 800 }}>
                        💰 +NT$ {result.earnedMoney}
                      </span>
                    ) : (
                      <span style={{ padding: '4px 12px', borderRadius: 999, background: 'rgba(71,85,105,0.65)', color: '#cbd5e1', fontSize: 12, fontWeight: 700 }}>
                        🚫 此野生怪未掉落金錢
                      </span>
                    )}
                    {result.droppedOres.map((oreId, i) => {
                      const ore = SPECIAL_ORE_MAP[oreId];
                      return (
                        <span
                          key={i}
                          style={{
                            padding: '4px 12px',
                            borderRadius: 999,
                            background: 'rgba(15, 23, 42, 0.85)',
                            border: `1px solid ${ore.color}`,
                            color: '#fff',
                            fontSize: 13,
                            fontWeight: 800,
                          }}
                        >
                          {ore.icon} +1 {ore.name}
                        </span>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div style={{ fontSize: 14, color: '#fecaca', marginBottom: 12 }}>
                  生命值歸零！已由救援隊送回基隆火車站休養補滿血量，建議先到「🍜 廟口商店」買補血美食並鍛造更強武器！
                </div>
              )}

              <button
                onClick={onFlee}
                style={{
                  padding: '10px 26px',
                  borderRadius: 999,
                  background: 'linear-gradient(135deg, #f59e0b, #ea580c)',
                  color: '#fff',
                  fontSize: 14,
                  fontWeight: 900,
                }}
              >
                繼續探險
              </button>
            </div>
          ) : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 9 }}>
                <button
                  disabled={busy}
                  onClick={() => handlePlayerAttack(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 7,
                    padding: '11px 14px',
                    borderRadius: 12,
                    background: 'linear-gradient(135deg, #ea580c, #dc2626)',
                    color: '#fff',
                    fontSize: 14,
                    fontWeight: 900,
                  }}
                >
                  <Sword size={17} /> 揮擊 ({weapon.name})
                </button>

                <button
                  disabled={busy || heavyCooldown > 0}
                  onClick={() => handlePlayerAttack(true)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 7,
                    padding: '11px 14px',
                    borderRadius: 12,
                    background:
                      heavyCooldown > 0
                        ? 'rgba(71, 85, 105, 0.5)'
                        : 'linear-gradient(135deg, #a855f7, #7c3aed)',
                    color: '#fff',
                    fontSize: 14,
                    fontWeight: 900,
                    opacity: heavyCooldown > 0 ? 0.6 : 1,
                  }}
                >
                  <Zap size={17} /> {heavyCooldown > 0 ? `蓄力冷卻 (${heavyCooldown})` : '蓄力重擊 (1.55x)'}
                </button>
              </div>

              {/* In-Battle Keelung Healing Food & Potion Belt */}
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: 12,
                  background: 'rgba(15, 23, 42, 0.72)',
                  border: '1px solid rgba(74, 222, 128, 0.28)',
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 800, color: '#86efac', marginBottom: 7 }}>
                  🍜 戰鬥補血補給（食用美食或海藍藥水）
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {potionsCount > 0 && (
                    <button
                      disabled={busy || hp >= playerMaxHp}
                      onClick={handleDrinkPotion}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '6px 10px',
                        borderRadius: 999,
                        background: hp < playerMaxHp ? '#15803d' : 'rgba(71,85,105,0.5)',
                        color: '#fff',
                        fontSize: 11,
                        fontWeight: 800,
                      }}
                    >
                      <Flame size={12} /> 海藍藥水 +70 ({potionsCount})
                    </button>
                  )}

                  {ownedFoods.map((food) => (
                    <button
                      key={food.id}
                      disabled={busy || hp >= playerMaxHp}
                      onClick={() => handleEatBattleFood(food.id, food.name, food.icon, food.healHp)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '6px 10px',
                        borderRadius: 999,
                        background: hp < playerMaxHp ? '#d97706' : 'rgba(71,85,105,0.5)',
                        color: '#fff',
                        fontSize: 11,
                        fontWeight: 800,
                      }}
                    >
                      <span>{food.icon}</span>
                      <span>
                        {food.name.slice(0, 5)} +{food.healHp} ({foodInventory[food.id]})
                      </span>
                    </button>
                  ))}

                  {potionsCount === 0 && ownedFoods.length === 0 && (
                    <span style={{ fontSize: 11, color: '#94a3b8' }}>
                      目前無補血食物，戰後可前往「🍜 廟口商店」購買基隆美食！
                    </span>
                  )}

                  <button
                    disabled={busy}
                    onClick={onFlee}
                    style={{
                      marginLeft: 'auto',
                      padding: '6px 12px',
                      borderRadius: 999,
                      background: 'rgba(30, 41, 59, 0.95)',
                      border: '1px solid rgba(148,163,184,0.35)',
                      color: '#cbd5e1',
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    🏃 撤退
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

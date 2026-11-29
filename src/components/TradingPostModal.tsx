import React, { useState } from 'react';
import { Coins, MapPin, Pickaxe, Sparkles, TrainFront, X } from 'lucide-react';
import { COAL_GRADES, getTotalCoalCount, getTotalCoalValue } from '../data/economy';
import { CoalGradeId } from '../types/game';
import { sound } from '../utils/sound';

interface TradingPostModalProps {
  isAtStation: boolean;
  money: number;
  totalEarnedMoney: number;
  coalInventory: Record<CoalGradeId, number>;
  onSellCoal: (gradeId: CoalGradeId, amount: number) => void;
  onSellAllCoal: () => void;
  onLocateStation: () => void;
  onClose: () => void;
}

export const TradingPostModal: React.FC<TradingPostModalProps> = ({
  isAtStation,
  money,
  totalEarnedMoney,
  coalInventory,
  onSellCoal,
  onSellAllCoal,
  onLocateStation,
  onClose,
}) => {
  const [lastSoldMessage, setLastSoldMessage] = useState<string | null>(null);

  const totalCount = getTotalCoalCount(coalInventory);
  const totalValue = getTotalCoalValue(coalInventory);

  const handleSellOne = (gradeId: CoalGradeId, name: string, price: number) => {
    sound.playCoinSell();
    onSellCoal(gradeId, 1);
    setLastSoldMessage(`售出 1 顆「${name}」，獲得 NT$ ${price}！`);
  };

  const handleSellAll = () => {
    if (totalValue <= 0) return;
    sound.playCoinSell();
    onSellAllCoal();
    setLastSoldMessage(`全部 ${totalCount} 顆基隆煤礦交易完成，入帳 NT$ ${totalValue}！`);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="panel-card"
        style={{ width: 'min(740px, 100%)', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '18px 22px',
            background: 'linear-gradient(135deg, rgba(29, 78, 216, 0.32), rgba(245, 158, 11, 0.22))',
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
                width: 46,
                height: 46,
                borderRadius: 14,
                background: 'linear-gradient(135deg, #1d4ed8, #f59e0b)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 16px rgba(245, 158, 11, 0.35)',
              }}
            >
              <TrainFront size={24} color="#fff" />
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 900, color: '#fff' }}>
                基隆火車站・黑金煤礦交易站
              </div>
              <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 2 }}>
                將各礦坑挖採的基隆煤炭換取現金，作為搭公車與計程車的探險旅費！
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

        {/* Status Summary Strip */}
        <div
          style={{
            padding: '12px 22px',
            background: 'rgba(15, 23, 42, 0.78)',
            borderBottom: '1px solid rgba(148,163,184,0.16)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: 11, color: '#94a3b8' }}>目前持有旅費</div>
              <div style={{ fontSize: 20, fontWeight: 900, color: '#4ade80', fontFamily: 'var(--font-mono)' }}>
                NT$ {money.toLocaleString()}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#94a3b8' }}>背包煤礦估值（{totalCount} 顆）</div>
              <div style={{ fontSize: 20, fontWeight: 900, color: '#fbbf24', fontFamily: 'var(--font-mono)' }}>
                NT$ {totalValue.toLocaleString()}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#94a3b8' }}>累計交易收入</div>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#cbd5e1', fontFamily: 'var(--font-mono)', marginTop: 3 }}>
                NT$ {totalEarnedMoney.toLocaleString()}
              </div>
            </div>
          </div>

          {!isAtStation && (
            <button
              onClick={() => {
                sound.playClick();
                onLocateStation();
                onClose();
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                borderRadius: 999,
                background: '#1a73e8',
                color: '#fff',
                fontSize: 12,
                fontWeight: 800,
              }}
            >
              <MapPin size={14} /> 需回到基隆火車站交易（點此定位）
            </button>
          )}
        </div>

        {/* Body: Coal Grades & Sell Controls */}
        <div style={{ padding: 20, overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {!isAtStation && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 12,
                background: 'rgba(234, 88, 12, 0.16)',
                border: '1px solid rgba(251, 146, 60, 0.45)',
                color: '#fed7aa',
                fontSize: 12,
                lineHeight: 1.55,
              }}
            >
              📍 你目前不在【基隆火車站・黑金交易站】。以下為你的煤礦背包清點，請先搭車或步行返回基隆火車站即可兌換現金！
            </div>
          )}

          {lastSoldMessage && (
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
              <Sparkles size={16} color="#4ade80" /> {lastSoldMessage}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 12 }}>
            {COAL_GRADES.map((grade) => {
              const count = coalInventory[grade.id] || 0;
              return (
                <div
                  key={grade.id}
                  style={{
                    padding: 14,
                    borderRadius: 14,
                    background: 'rgba(30, 41, 59, 0.72)',
                    border: `1.5px solid ${count > 0 ? grade.color : 'rgba(148,163,184,0.2)'}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 28 }}>{grade.icon}</span>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 900, color: '#fff' }}>{grade.name}</div>
                        <div style={{ fontSize: 11, color: grade.color, fontWeight: 700 }}>{grade.seamTag}</div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 14, fontWeight: 900, color: '#4ade80', fontFamily: 'var(--font-mono)' }}>
                        NT$ {grade.price}
                      </div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>持有：{count} 顆</div>
                    </div>
                  </div>

                  <p style={{ fontSize: 12, color: '#cbd5e1', lineHeight: 1.5 }}>{grade.description}</p>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'auto' }}>
                    <button
                      disabled={!isAtStation || count <= 0}
                      onClick={() => handleSellOne(grade.id, grade.name, grade.price)}
                      style={{
                        padding: '7px 14px',
                        borderRadius: 999,
                        background: isAtStation && count > 0 ? grade.color : 'rgba(71, 85, 105, 0.5)',
                        color: '#fff',
                        fontSize: 12,
                        fontWeight: 800,
                        opacity: isAtStation && count > 0 ? 1 : 0.5,
                        cursor: isAtStation && count > 0 ? 'pointer' : 'not-allowed',
                      }}
                    >
                      賣出 1 顆 (+${grade.price})
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div
            style={{
              padding: 12,
              borderRadius: 12,
              background: 'rgba(15, 23, 42, 0.65)',
              border: '1px solid rgba(148,163,184,0.2)',
              fontSize: 12,
              color: '#94a3b8',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Pickaxe size={16} color="#f59e0b" />
            <span>
              <strong>賺錢秘訣：</strong>進入任一座礦坑的 360° 實景後，點擊底部「⛏️ 開採煤脈賺旅費」或完成礦坑勘察步驟，就能持續挖出木山層煉焦煤與焦炭結晶帶回基隆火車站換錢！
            </span>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '14px 20px',
            borderTop: '1px solid rgba(148,163,184,0.2)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
            flexWrap: 'wrap',
            background: 'rgba(9, 14, 22, 0.88)',
          }}
        >
          <button
            onClick={onClose}
            style={{
              padding: '9px 18px',
              borderRadius: 999,
              background: 'rgba(148,163,184,0.16)',
              color: '#cbd5e1',
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            離開交易站
          </button>

          <button
            disabled={!isAtStation || totalValue <= 0}
            onClick={handleSellAll}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '11px 22px',
              borderRadius: 999,
              background:
                isAtStation && totalValue > 0
                  ? 'linear-gradient(135deg, #16a34a, #15803d)'
                  : 'rgba(71, 85, 105, 0.5)',
              color: '#fff',
              fontSize: 14,
              fontWeight: 900,
              opacity: isAtStation && totalValue > 0 ? 1 : 0.55,
              cursor: isAtStation && totalValue > 0 ? 'pointer' : 'not-allowed',
              boxShadow: isAtStation && totalValue > 0 ? '0 6px 20px rgba(22, 163, 74, 0.42)' : 'none',
            }}
          >
            <Coins size={17} />
            <span>一鍵全部煤礦換現金 (+NT$ {totalValue.toLocaleString()})</span>
          </button>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { Award, Sparkles, Trophy } from 'lucide-react';
import { MINE_MAP, MINE_SITES } from '../data/mines';

interface MineCompleteModalProps {
  mineId: string;
  completedCount: number;
  onClose: () => void;
}

export const MineCompleteModal: React.FC<MineCompleteModalProps> = ({
  mineId,
  completedCount,
  onClose,
}) => {
  const mine = MINE_MAP[mineId];
  if (!mine) return null;

  const isGrandVictory = completedCount >= MINE_SITES.length;

  return (
    <div className="modal-backdrop" onClick={onClose} style={{ zIndex: 2500 }}>
      <div
        className="panel-card"
        style={{
          width: 'min(540px, 100%)',
          padding: 28,
          textAlign: 'center',
          border: '2px solid #f59e0b',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #f59e0b, #ea580c)',
            margin: '0 auto 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 36px rgba(245, 158, 11, 0.55)',
          }}
        >
          {isGrandVictory ? <Trophy size={36} color="#fff" /> : <Award size={36} color="#fff" />}
        </div>

        <div
          style={{
            fontSize: 12,
            fontWeight: 800,
            color: '#fbbf24',
            letterSpacing: '0.08em',
            marginBottom: 6,
          }}
        >
          {isGrandVictory ? '🏆 基隆七大行政區・十座礦坑全制霸！' : `✨ 礦坑勘察任務完成 (${completedCount}/${MINE_SITES.length})`}
        </div>

        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 24, fontWeight: 900, marginBottom: 8 }}>
          {mine.name}
        </h2>
        <div style={{ fontSize: 13, color: '#94a3b8', marginBottom: 18 }}>
          任務《{mine.questTitle}》已圓滿結案！
        </div>

        <div
          style={{
            background: 'rgba(245, 158, 11, 0.14)',
            border: '1px solid rgba(245, 158, 11, 0.45)',
            borderRadius: 14,
            padding: 16,
            marginBottom: 18,
            textAlign: 'left',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 900, color: '#fde68a', marginBottom: 4 }}>
            <Sparkles size={15} /> 獲得歷史珍藏遺物：{mine.relicName}
          </div>
          <p style={{ fontSize: 13, color: '#fef3c7', lineHeight: 1.6 }}>{mine.relicDescription}</p>
        </div>

        <p style={{ fontSize: 12, color: '#cbd5e1', lineHeight: 1.65, textAlign: 'left', marginBottom: 22 }}>
          <strong style={{ color: '#fff' }}>📜 歷史檔案解鎖：</strong>
          {mine.historicalArchive}
        </p>

        <button
          onClick={onClose}
          style={{
            width: '100%',
            padding: '13px 20px',
            borderRadius: 999,
            background: 'linear-gradient(135deg, #f59e0b, #ea580c)',
            color: '#fff',
            fontSize: 15,
            fontWeight: 900,
          }}
        >
          {isGrandVictory ? '太棒了！繼續自由暢遊基隆礦業地圖' : '收進探險手札，前往下一座基隆礦坑！'}
        </button>
      </div>
    </div>
  );
};

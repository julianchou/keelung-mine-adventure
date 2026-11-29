import React, { useState } from 'react';
import { Award, BookOpen, Compass, MapPin, X } from 'lucide-react';
import { MINE_MAP, MINE_SITES } from '../data/mines';
import { CLUES } from '../data/routesAndNpcs';
import { TOOL_MAP } from '../data/tools';
import { GameSaveState } from '../types/game';
import { sound } from '../utils/sound';

interface ClueNotebookProps {
  gameState: GameSaveState;
  onJumpToMine: (mineId: string) => void;
  onClose: () => void;
}

export const ClueNotebook: React.FC<ClueNotebookProps> = ({ gameState, onJumpToMine, onClose }) => {
  const [tab, setTab] = useState<'clues' | 'mines' | 'relics'>('clues');

  const unlockedClues = CLUES.filter((c) => gameState.unlockedClueIds.includes(c.id));

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="panel-card"
        style={{ width: 'min(820px, 100%)', maxHeight: '88vh', display: 'flex', flexDirection: 'column' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 22px',
            borderBottom: '1px solid rgba(148,163,184,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <BookOpen size={20} color="#60a5fa" />
            <div>
              <div style={{ fontSize: 18, fontWeight: 900 }}>基隆黑金探險手札</div>
              <div style={{ fontSize: 11, color: '#94a3b8' }}>
                已收集線索 {unlockedClues.length}/{CLUES.length}｜已完成礦坑 {gameState.completedMineIds.length}/{MINE_SITES.length}
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: 'rgba(148,163,184,0.16)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Tabs */}
        <div
          style={{
            display: 'flex',
            gap: 8,
            padding: '12px 20px 0',
            borderBottom: '1px solid rgba(148,163,184,0.18)',
          }}
        >
          {(
            [
              { id: 'clues', label: `💬 NPC 提示線索 (${unlockedClues.length})` },
              { id: 'mines', label: `⛏️ 基隆十大礦坑 (${gameState.completedMineIds.length}/10)` },
              { id: 'relics', label: `🏅 歷史珍藏遺物 (${gameState.collectedRelicMineIds.length}/10)` },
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
                borderBottom: tab === t.id ? '3px solid #f59e0b' : '3px solid transparent',
                color: tab === t.id ? '#fbbf24' : '#94a3b8',
                fontWeight: 800,
                fontSize: 13,
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div style={{ padding: 20, overflowY: 'auto', flex: 1 }}>
          {tab === 'clues' && (
            <>
              {unlockedClues.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: '#94a3b8' }}>
                  <div style={{ fontSize: 36, marginBottom: 10 }}>📝</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#e2e8f0', marginBottom: 6 }}>
                    尚未記錄任何 NPC 提示
                  </div>
                  <p style={{ fontSize: 13 }}>
                    在地圖上點擊道路上的「💬」據點移動前往，與基隆在地長輩、老礦工與志工對話，重要線索將自動收錄在此！
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {unlockedClues.map((clue) => {
                    const mine = MINE_MAP[clue.mineId];
                    const tool = clue.recommendedTool ? TOOL_MAP[clue.recommendedTool] : null;
                    return (
                      <div
                        key={clue.id}
                        style={{
                          padding: 14,
                          borderRadius: 14,
                          background: 'rgba(30, 41, 59, 0.72)',
                          border: '1px solid rgba(148,163,184,0.22)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
                          <div style={{ fontSize: 14, fontWeight: 900, color: '#fde68a' }}>{clue.title}</div>
                          <span style={{ fontSize: 11, color: '#93c5fd', fontWeight: 700 }}>
                            來源：{clue.sourceNpcName}
                          </span>
                        </div>
                        <p style={{ fontSize: 13, color: '#e2e8f0', lineHeight: 1.6 }}>{clue.content}</p>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10, alignItems: 'center' }}>
                          {mine && (
                            <span style={{ fontSize: 11, padding: '3px 9px', borderRadius: 999, background: 'rgba(234,88,12,0.2)', color: '#fdba74', fontWeight: 700 }}>
                              ⛏️ {mine.name}
                            </span>
                          )}
                          {tool && (
                            <span style={{ fontSize: 11, padding: '3px 9px', borderRadius: 999, background: 'rgba(59,130,246,0.2)', color: '#bfdbfe', fontWeight: 700 }}>
                              建議工具：{tool.icon} {tool.name}
                            </span>
                          )}
                          {clue.bearingHint !== undefined && (
                            <span style={{ fontSize: 11, padding: '3px 9px', borderRadius: 999, background: 'rgba(16,185,129,0.2)', color: '#6ee7b7', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                              <Compass size={12} /> 目標方位：{clue.bearingHint}°
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {tab === 'mines' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 12 }}>
              {MINE_SITES.map((mine) => {
                const done = gameState.completedMineIds.includes(mine.id);
                const doneSteps = mine.steps.filter((s) => gameState.completedStepIds.includes(s.id)).length;
                return (
                  <div
                    key={mine.id}
                    style={{
                      padding: 14,
                      borderRadius: 14,
                      background: done ? 'rgba(20, 83, 45, 0.25)' : 'rgba(30, 41, 59, 0.72)',
                      border: `1px solid ${done ? '#4ade80' : 'rgba(148,163,184,0.22)'}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <div>
                        <div style={{ fontSize: 11, color: '#94a3b8' }}>
                          {mine.code}｜{mine.district}｜{mine.era}｜{mine.coalSeam}
                        </div>
                        <div style={{ fontSize: 15, fontWeight: 900, color: '#fff', marginTop: 2 }}>{mine.name}</div>
                      </div>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 800,
                          padding: '3px 8px',
                          borderRadius: 999,
                          background: done ? '#16a34a' : '#d97706',
                          color: '#fff',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {done ? '✓ 已完成' : `${doneSteps}/${mine.steps.length}`}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: '#cbd5e1', lineHeight: 1.5 }}>{mine.questBrief}</div>
                    <button
                      onClick={() => {
                        sound.playClick();
                        onJumpToMine(mine.id);
                        onClose();
                      }}
                      style={{
                        marginTop: 'auto',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        padding: '7px 12px',
                        borderRadius: 999,
                        background: 'rgba(26, 115, 232, 0.22)',
                        border: '1px solid #3b82f6',
                        color: '#93c5fd',
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      <MapPin size={13} /> 在地圖上標記定位
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'relics' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              {MINE_SITES.map((mine) => {
                const collected = gameState.collectedRelicMineIds.includes(mine.id);
                return (
                  <div
                    key={mine.id}
                    style={{
                      padding: 14,
                      borderRadius: 14,
                      background: collected
                        ? 'linear-gradient(145deg, rgba(245, 158, 11, 0.18), rgba(15, 23, 42, 0.9))'
                        : 'rgba(15, 23, 42, 0.6)',
                      border: `1px solid ${collected ? '#f59e0b' : 'rgba(148,163,184,0.16)'}`,
                      opacity: collected ? 1 : 0.55,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <Award size={18} color={collected ? '#fbbf24' : '#64748b'} />
                      <div style={{ fontSize: 13, fontWeight: 900, color: collected ? '#fef3c7' : '#94a3b8' }}>
                        {collected ? mine.relicName : '尚未解鎖歷史遺物'}
                      </div>
                    </div>
                    <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 4 }}>
                      {mine.district}・{mine.name}
                    </div>
                    <p style={{ fontSize: 12, color: '#cbd5e1', lineHeight: 1.5 }}>
                      {collected ? mine.relicDescription : '完成此礦坑全部勘察步驟後即可收藏此珍貴黑金文物。'}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

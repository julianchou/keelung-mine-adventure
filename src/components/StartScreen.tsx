import React, { useState } from 'react';
import { Coins, Compass, Map, Play, RotateCcw, Sparkles, Wrench } from 'lucide-react';
import { DEFAULT_STARTING_MONEY } from '../data/economy';
import { MINE_SITES } from '../data/mines';
import { NPCS } from '../data/routesAndNpcs';
import { TOOLS } from '../data/tools';

interface StartScreenProps {
  hasSavedProgress: boolean;
  completedMinesCount: number;
  currentMoney: number;
  onStartGame: (startingMoney: number) => void;
  onResetAndStart: (startingMoney: number) => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({
  hasSavedProgress,
  completedMinesCount,
  currentMoney,
  onStartGame,
  onResetAndStart,
}) => {
  const [presetMoney, setPresetMoney] = useState<number>(DEFAULT_STARTING_MONEY);
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 3000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        background: '#080c14',
        overflowY: 'auto',
      }}
    >
      {/* Atmospheric Background */}
      <img
        src="./scenes/daganlin_tunnel.jpg"
        alt="基隆煤礦背景"
        style={{
          position: 'fixed',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.34,
          filter: 'blur(2px) contrast(1.1)',
        }}
      />
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 35%, rgba(15, 23, 42, 0.45) 0%, rgba(7, 11, 18, 0.92) 80%)',
        }}
      />

      <div
        className="panel-card"
        style={{
          position: 'relative',
          zIndex: 10,
          width: 'min(760px, 100%)',
          padding: '32px 28px',
          border: '1px solid rgba(245, 158, 11, 0.38)',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '5px 14px',
            borderRadius: 999,
            background: 'rgba(245, 158, 11, 0.16)',
            border: '1px solid rgba(245, 158, 11, 0.45)',
            color: '#fcd34d',
            fontSize: 12,
            fontWeight: 800,
            marginBottom: 14,
          }}
        >
          <Sparkles size={14} /> 基隆市七大行政區・百年黑金歷史實景探險
        </div>

        <h1
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 'clamp(28px, 5vw, 44px)',
            fontWeight: 900,
            lineHeight: 1.2,
            letterSpacing: '0.02em',
            background: 'linear-gradient(135deg, #fffbeb 0%, #fbbf24 55%, #f97316 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: 10,
          }}
        >
          基隆黑金紀行：礦坑探險者
        </h1>

        <p style={{ fontSize: 15, color: '#cbd5e1', lineHeight: 1.7, marginBottom: 22 }}>
          從 1876 年八斗子「清國井」、中山「大竿林炭礦」、安樂「大武崙六坑」，一路深入仁愛獅球嶺、紅淡山三坑、信義月眉山與深澳坑、暖暖荖寮坑至七堵瑪陵焦炭窯與友蚋福基煤礦。選擇你的探險工具，在模擬 Google 地圖與 360° 街景實景中沿途訪問在地人、破解百年黑金之謎！
        </p>

        {/* Feature Highlights */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: 10,
            marginBottom: 24,
          }}
        >
          {[
            { icon: <Map size={18} color="#60a5fa" />, title: '模擬 Google 地圖', desc: '全基隆 7 區真實座標＋導航路線' },
            { icon: <Compass size={18} color="#fbbf24" />, title: `${MINE_SITES.length} 座真實礦坑`, desc: '大武崙、大竿林、八斗子、七堵全收錄' },
            { icon: <Wrench size={18} color="#f97316" />, title: `3D 礦坑挖礦＋6工具`, desc: '類 Minecraft 3D 挖煤、回基隆火車站換旅費' },
            { icon: <span style={{ fontSize: 17 }}>🚌</span>, title: `步行/公車/計程車`, desc: `Google 實景動態移動＋沿途遇見 ${NPCS.length} 位 NPC` },
          ].map((item, i) => (
            <div
              key={i}
              style={{
                background: 'rgba(30, 41, 59, 0.72)',
                border: '1px solid rgba(148,163,184,0.2)',
                borderRadius: 12,
                padding: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 800, fontSize: 13, marginBottom: 4 }}>
                {item.icon}
                <span>{item.title}</span>
              </div>
              <div style={{ fontSize: 11, color: '#94a3b8', lineHeight: 1.45 }}>{item.desc}</div>
            </div>
          ))}
        </div>

        {/* Starting Travel Budget Preset (Keelung Train Station start) */}
        <div
          style={{
            marginBottom: 20,
            padding: 14,
            borderRadius: 14,
            background: 'rgba(15, 23, 42, 0.78)',
            border: '1px solid rgba(74, 222, 128, 0.32)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, fontWeight: 800, color: '#86efac' }}>
              <Coins size={16} /> 預設起始旅費（起點：基隆火車站・黑金交易站）
            </div>
            {hasSavedProgress && (
              <span style={{ fontSize: 12, color: '#fbbf24', fontFamily: 'var(--font-mono)' }}>
                存檔餘額：NT$ {currentMoney.toLocaleString()}
              </span>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            {[150, 300, 500, 1000].map((amt) => (
              <button
                key={amt}
                onClick={() => setPresetMoney(amt)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 999,
                  fontSize: 13,
                  fontWeight: 800,
                  fontFamily: 'var(--font-mono)',
                  background: presetMoney === amt ? '#16a34a' : 'rgba(30, 41, 59, 0.9)',
                  border: presetMoney === amt ? '1.5px solid #86efac' : '1px solid rgba(148,163,184,0.3)',
                  color: '#fff',
                }}
              >
                NT$ {amt}
              </button>
            ))}
            <span style={{ fontSize: 11, color: '#94a3b8' }}>
              步行免費｜公車每段 $15｜計程車起跳 $85（挖煤可回基隆火車站換錢）
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            onClick={() => onStartGame(presetMoney)}
            style={{
              flex: '1 1 220px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              padding: '14px 24px',
              borderRadius: 999,
              background: 'linear-gradient(135deg, #f59e0b, #ea580c)',
              color: '#fff',
              fontSize: 16,
              fontWeight: 900,
              boxShadow: '0 8px 24px rgba(234, 88, 12, 0.45)',
            }}
          >
            <Play size={18} fill="currentColor" />
            <span>
              {hasSavedProgress
                ? `繼續探險（已完成 ${completedMinesCount}/${MINE_SITES.length} 座礦坑）`
                : `帶著 NT$ ${presetMoney} 從基隆火車站出發！`}
            </span>
          </button>

          {hasSavedProgress && (
            <button
              onClick={() => onResetAndStart(presetMoney)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '13px 18px',
                borderRadius: 999,
                background: 'rgba(30, 41, 59, 0.9)',
                border: '1px solid rgba(148,163,184,0.35)',
                color: '#cbd5e1',
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              <RotateCcw size={15} />
              <span>以 NT$ {presetMoney} 重新開始</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

import { ToolDefinition, ToolId } from '../types/game';

export const TOOLS: ToolDefinition[] = [
  {
    id: 'headlamp',
    name: '防爆礦工頭燈',
    shortName: '礦工頭燈',
    englishName: 'Explosion-Proof Headlamp',
    icon: '🔦',
    color: '#F59E0B',
    summary: '在昏暗坑道實景中開啟聚光照明光束，顯露隱蔽的岩壁暗號、礦柱刻痕與安全支道。',
    usageTip: '切換為主動工具後移動滑鼠，光束將驅散黑暗並鎖定隱藏熱點。',
    historicalNote: '從早年電石燈（磺火燈）演進至蓄電池防爆頭燈，是礦工深入地底的生命之光。',
  },
  {
    id: 'gas_detector',
    name: '安全沼氣偵測儀',
    shortName: '沼氣偵測',
    englishName: 'Davy Safety Methane Detector',
    icon: '📟',
    color: '#10B981',
    summary: '實時量測甲烷濃度與坑內通風氣流方向，檢驗封閉風坑與焦炭窯口是否安全。',
    usageTip: '對準井口、坑道死角或窯體啟動偵測，判讀氣流與氣體數值。',
    historicalNote: '改良自十九世紀英國「戴維安全燈」，老礦工稱之為測瓦斯燈，火苗拉長變藍即代表沼氣超標。',
  },
  {
    id: 'geology_hammer',
    name: '地質鎚與採樣袋',
    shortName: '地質採樣',
    englishName: 'Geologist Pick & Sample Kit',
    icon: '⛏️',
    color: '#F97316',
    summary: '敲擊岩壁聽音辨別「木山層／石底層」煤脈，採集生煤、焦炭與歷史地質標本。',
    usageTip: '點選煤層露頭或窯渣熱點進行敲擊採樣，辨識優質煉焦煤。',
    historicalNote: '基隆煤田主要由木山層與石底層構成，其中木山層以高黏結性優質煉焦煤聞名全台。',
  },
  {
    id: 'compass',
    name: '測繪羅盤與坡度儀',
    shortName: '測繪羅盤',
    englishName: 'Surveyor Compass & Clinometer',
    icon: '🧭',
    color: '#3B82F6',
    summary: '精準量測實景視角方位角，依 NPC 提供的度數定位隱蔽排煙道、界碑與舊坑口。',
    usageTip: '左右拖曳環景對準手札記載的目標方位角，鎖定後即可發現隱藏遺跡。',
    historicalNote: '日治時期礦區測繪技師靠羅盤與經緯儀在基隆陡峭山稜間繪製精確的坑道平面圖。',
  },
  {
    id: 'uv_camera',
    name: 'UV 勘察相機',
    shortName: 'UV 相機',
    englishName: 'UV Survey Camera',
    icon: '📷',
    color: '#A855F7',
    summary: '拍攝古蹟存證，並切換紫外光濾鏡顯影風化模糊的碑文、捲揚機銘牌與失落藍圖。',
    usageTip: '對準石碑、舊鐵軌、紅磚機座或炭柱按快門，還原肉眼難辨的歷史字跡。',
    historicalNote: '許多清代與日治時期的礦場石碑經百年基隆酸雨侵蝕，唯有光學增強能重現細節。',
  },
  {
    id: 'grappling_kit',
    name: '鋼索鉤爪與木楔組',
    shortName: '鋼索木楔',
    englishName: 'Rigging & Pit-Prop Kit',
    icon: '🪝',
    color: '#EC4899',
    summary: '跨越崩壞的運煤輕鐵斷橋、補強腐朽相思木坑架，安全挺進封閉遺址深處。',
    usageTip: '在斷橋橋墩或危險木架處使用，即可架設安全通道解鎖任務點。',
    historicalNote: '傳統台灣煤礦大量使用堅韌的「相思木」作為坑內支撐材，遇重壓會發出「劈啪」聲預警礦工撤離。',
  },
];

export const TOOL_MAP: Record<ToolId, ToolDefinition> = TOOLS.reduce(
  (acc, tool) => {
    acc[tool.id] = tool;
    return acc;
  },
  {} as Record<ToolId, ToolDefinition>
);

export const DEFAULT_EQUIPPED_TOOLS: ToolId[] = ['headlamp', 'compass', 'uv_camera'];

export type BgmZoneId =
  | 'title'
  | 'map'
  | 'transit_walk'
  | 'transit_bus'
  | 'transit_taxi'
  | 'streetview_mine'
  | 'mine_3d'
  | 'trading_post'
  | 'npc_dialog'
  | 'battle';

export interface BgmTrackMeta {
  id: BgmZoneId;
  label: string;
  sceneDesc: string;
  fileName: string;
  ytLibraryKeywords: string;
  moodTag: string;
  tempoBpm: number;
}

export const BGM_TRACKS: BgmTrackMeta[] = [
  {
    id: 'title',
    label: '標題與基隆港都序曲',
    sceneDesc: '遊戲首頁與片頭氛圍',
    fileName: 'title.mp3',
    ytLibraryKeywords: 'Nostalgic Piano / Cinematic Ambient',
    moodTag: '懷舊鋼琴',
    tempoBpm: 76,
  },
  {
    id: 'map',
    label: '基隆七區地圖探索',
    sceneDesc: '瀏覽模擬 Google 地圖與規劃路線時',
    fileName: 'map.mp3',
    ytLibraryKeywords: 'Acoustic Folk / Travel Guitar',
    moodTag: '輕快民謠',
    tempoBpm: 102,
  },
  {
    id: 'transit_walk',
    label: '雨都步行街景漫遊',
    sceneDesc: '選擇「步行」沿基隆街巷實景前進時',
    fileName: 'transit_walk.mp3',
    ytLibraryKeywords: 'Lofi Rain / Gentle Walking Acoustic',
    moodTag: '細雨散步',
    tempoBpm: 84,
  },
  {
    id: 'transit_bus',
    label: '基隆市公車山海線',
    sceneDesc: '搭乘「基隆市公車」實景移動時',
    fileName: 'transit_bus.mp3',
    ytLibraryKeywords: 'Chill Road Trip / Indie Pop Instrumental',
    moodTag: '公路輕快',
    tempoBpm: 112,
  },
  {
    id: 'transit_taxi',
    label: '計程車高速疾走',
    sceneDesc: '搭乘「計程車」跳錶快速穿梭時',
    fileName: 'transit_taxi.mp3',
    ytLibraryKeywords: 'Upbeat City Jazz / Funk Groove',
    moodTag: '都會爵士',
    tempoBpm: 128,
  },
  {
    id: 'streetview_mine',
    label: '礦坑 360° 實景勘察',
    sceneDesc: '進入各歷史礦坑 360° 實景解謎時',
    fileName: 'streetview_mine.mp3',
    ytLibraryKeywords: 'Mysterious Documentary / Dark Ambient',
    moodTag: '神祕探險',
    tempoBpm: 68,
  },
  {
    id: 'mine_3d',
    label: '3D 體素礦坑挖礦',
    sceneDesc: '進入類 Minecraft 3D 地底礦坑開採煤脈時',
    fileName: 'mine_3d.mp3',
    ytLibraryKeywords: 'Deep Cave Synth / Underground Adventure',
    moodTag: '深坑冒險',
    tempoBpm: 92,
  },
  {
    id: 'trading_post',
    label: '基隆火車站黑金交易站',
    sceneDesc: '於基隆火車站買賣煤炭換旅費時',
    fileName: 'trading_post.mp3',
    ytLibraryKeywords: 'Vintage Market / Ragtime / Accordion',
    moodTag: '復古商站',
    tempoBpm: 116,
  },
  {
    id: 'npc_dialog',
    label: '基隆在地人訪談小調',
    sceneDesc: '與老礦工、茶行阿嬤、志工對話聽故事時',
    fileName: 'npc_dialog.mp3',
    ytLibraryKeywords: 'Warm Music Box / Traditional Folk',
    moodTag: '溫馨故事',
    tempoBpm: 80,
  },
  {
    id: 'battle',
    label: '礦坑怪物決戰配樂',
    sceneDesc: '與各行政區場域怪物對決戰鬥時',
    fileName: 'battle.mp3',
    ytLibraryKeywords: 'Epic Action Battle / Energetic Rock Synth',
    moodTag: '熱血戰鬥',
    tempoBpm: 142,
  },
];

export const BGM_TRACK_MAP: Record<BgmZoneId, BgmTrackMeta> = BGM_TRACKS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<BgmZoneId, BgmTrackMeta>
);

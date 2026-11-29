import { CoalGradeDefinition, CoalGradeId, TransportMode, TransportModeDefinition } from '../types/game';

export const DEFAULT_STARTING_MONEY = 300;

/** Speed in km/h for authentic Keelung travel time estimation (10 real minutes = 10 game seconds!) */
export const TRANSPORT_SPEED_KMH: Record<TransportMode, number> = {
  walk: 4.8,  // ~12.5 min per km -> 0.8 km = 10 min = 10 sec
  bus: 20.0,  // ~3.0 min per km including Keelung stops
  taxi: 36.0, // ~1.67 min per km direct ride
};

export function haversineKm(a: [number, number], b: [number, number]): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b[0] - a[0]);
  const dLon = toRad(b[1] - a[1]);
  const lat1 = toRad(a[0]);
  const lat2 = toRad(b[0]);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
  // Multiply by 1.28 for realistic winding Keelung hillside/coastal roads
  return 2 * R * Math.asin(Math.sqrt(h)) * 1.28;
}

export interface RouteTimeMetrics {
  totalDistanceKm: number;
  realMinutes: number;
  /** Exact 10 real min = 10 game sec mapping (1 min = 1 sec) */
  gameSeconds: number;
  segmentDistancesKm: number[];
  segmentDurationsMs: number[];
}

export function calculateRouteTimeMetrics(
  coordsList: Array<[number, number]>,
  mode: TransportMode
): RouteTimeMetrics {
  if (coordsList.length < 2) {
    return {
      totalDistanceKm: 0,
      realMinutes: 0,
      gameSeconds: 0,
      segmentDistancesKm: [],
      segmentDurationsMs: [],
    };
  }

  const speedKmh = TRANSPORT_SPEED_KMH[mode];
  const segmentDistancesKm: number[] = [];
  const segmentDurationsMs: number[] = [];

  for (let i = 0; i < coordsList.length - 1; i++) {
    const dist = Math.max(0.25, haversineKm(coordsList[i], coordsList[i + 1]));
    segmentDistancesKm.push(dist);
    const segMinutes = (dist / speedKmh) * 60;
    // 10 minutes real = 10 seconds game => 1 minute = 1000 ms (minimum 1.2s per segment for visual clarity)
    const segMs = Math.max(mode === 'walk' ? 2000 : 1100, Math.round(segMinutes * 1000));
    segmentDurationsMs.push(segMs);
  }

  const totalDistanceKm = segmentDistancesKm.reduce((s, d) => s + d, 0);
  const totalMs = segmentDurationsMs.reduce((s, t) => s + t, 0);
  const gameSeconds = Math.round(totalMs / 1000);
  const realMinutes = Math.max(1, gameSeconds); // 1 real min = 1 game sec

  return {
    totalDistanceKm,
    realMinutes,
    gameSeconds,
    segmentDistancesKm,
    segmentDurationsMs,
  };
}

export const TRANSPORT_MODES: TransportModeDefinition[] = [
  {
    id: 'walk',
    name: '步行探訪',
    shortName: '步行',
    icon: '🚶',
    msPerSegment: 1750,
    baseFare: 0,
    farePerSegment: 0,
    speedLabel: '慢速・免費',
    description: '免費徒步漫遊基隆街巷與山徑，最容易細看街景並遇見沿途在地人。',
    accentColor: '#10b981',
  },
  {
    id: 'bus',
    name: '基隆市公車',
    shortName: '公車',
    icon: '🚌',
    msPerSegment: 1050,
    baseFare: 0,
    farePerSegment: 15,
    maxFare: 45,
    speedLabel: '中速・每段 $15',
    description: '搭乘基隆市公車沿山海幹線前進，車資親民且同樣能於站牌下車打聽提示。',
    accentColor: '#3b82f6',
  },
  {
    id: 'taxi',
    name: '計程車直達',
    shortName: '計程車',
    icon: '🚕',
    msPerSegment: 580,
    baseFare: 85,
    farePerSegment: 30,
    speedLabel: '極速・起跳 $85',
    description: '快速跳錶穿梭基隆七大行政區，節省跨區長途移動時間。',
    accentColor: '#f59e0b',
  },
];

export const TRANSPORT_MAP: Record<TransportMode, TransportModeDefinition> = TRANSPORT_MODES.reduce(
  (acc, m) => {
    acc[m.id] = m;
    return acc;
  },
  {} as Record<TransportMode, TransportModeDefinition>
);

export function calculateTransportFare(mode: TransportMode, segments: number): number {
  if (segments <= 0 || mode === 'walk') return 0;
  const def = TRANSPORT_MAP[mode];
  const raw = def.baseFare + def.farePerSegment * segments;
  return def.maxFare !== undefined ? Math.min(raw, def.maxFare) : raw;
}

export const COAL_GRADES: CoalGradeDefinition[] = [
  {
    id: 'raw_coal',
    name: '基隆生煤原礦',
    seamTag: '露頭原煤',
    icon: '🪨',
    price: 45,
    color: '#94a3b8',
    description: '常見於山壁露頭的原生煤塊，在基隆火車站交易站可穩定換取車資。',
  },
  {
    id: 'shidi_bright',
    name: '石底層亮煤',
    seamTag: '石底層・高熱值',
    icon: '⬛',
    price: 80,
    color: '#38bdf8',
    description: '斷面呈黑亮光澤的優質燃料煤，盛產於八斗子、月眉山、深澳坑與暖暖。',
  },
  {
    id: 'mushan_coking',
    name: '木山層頂級煉焦煤',
    seamTag: '木山層・台肥首選',
    icon: '✨',
    price: 135,
    color: '#f59e0b',
    description: '高黏結性的稀有煉焦煤，大竿林、大武崙與七堵煤脈的招牌高價黑金！',
  },
  {
    id: 'golden_coke',
    name: '百年銀灰焦炭結晶',
    seamTag: '極品珍稀黑金',
    icon: '💎',
    price: 220,
    color: '#c084fc',
    description: '叩之有清脆金屬聲的頂級焦炭與深層礦脈結晶，基隆交易站重金收購！',
  },
];

export const COAL_GRADE_MAP: Record<CoalGradeId, CoalGradeDefinition> = COAL_GRADES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CoalGradeId, CoalGradeDefinition>
);

export function createEmptyCoalInventory(): Record<CoalGradeId, number> {
  return {
    raw_coal: 0,
    shidi_bright: 0,
    mushan_coking: 0,
    golden_coke: 0,
  };
}

export function getTotalCoalCount(inv: Record<CoalGradeId, number>): number {
  return (inv.raw_coal || 0) + (inv.shidi_bright || 0) + (inv.mushan_coking || 0) + (inv.golden_coke || 0);
}

export function getTotalCoalValue(inv: Record<CoalGradeId, number>): number {
  return COAL_GRADES.reduce((sum, g) => sum + (inv[g.id] || 0) * g.price, 0);
}

/** Roll a mined coal reward weighted by the mine's real geological seam */
export function rollMinedCoal(coalSeam?: '木山層' | '石底層' | '木山層／石底層'): CoalGradeId {
  const r = Math.random();
  if (r > 0.88) return 'golden_coke';
  if (coalSeam === '木山層') {
    if (r > 0.38) return 'mushan_coking';
    if (r > 0.16) return 'shidi_bright';
    return 'raw_coal';
  }
  if (coalSeam === '木山層／石底層') {
    if (r > 0.52) return 'mushan_coking';
    if (r > 0.22) return 'shidi_bright';
    return 'raw_coal';
  }
  // 石底層 default
  if (r > 0.68) return 'mushan_coking';
  if (r > 0.26) return 'shidi_bright';
  return 'raw_coal';
}

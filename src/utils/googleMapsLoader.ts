export interface GoogleStreetViewPanorama {
  setPosition: (pos: { lat: number; lng: number }) => void;
  setPano: (pano: string) => void;
  setPov: (pov: { heading: number; pitch: number }) => void;
  setVisible: (visible: boolean) => void;
  getPov: () => { heading: number; pitch: number };
  addListener: (eventName: string, handler: () => void) => { remove: () => void };
}

export interface GoogleStreetViewService {
  getPanorama: (
    request: {
      location: { lat: number; lng: number };
      radius?: number;
      sources?: string[];
      source?: string;
      preference?: string;
    },
    callback: (
      data: {
        copyright?: string;
        links?: Array<{ heading?: number; pano?: string; description?: string }>;
        location?: {
          pano?: string;
          description?: string;
          latLng?: { lat: () => number; lng: () => number };
        };
      } | null,
      status: string
    ) => void
  ) => void;
}

export interface LoadedStreetViewLib {
  StreetViewPanorama: new (
    container: HTMLElement,
    opts: Record<string, unknown>
  ) => GoogleStreetViewPanorama;
  StreetViewService: new () => GoogleStreetViewService;
  StreetViewSource?: { OUTDOOR: string; GOOGLE?: string; DEFAULT: string };
  StreetViewPreference?: { NEAREST: string; BEST: string };
}

export interface GoogleDirectionsService {
  route: (
    request: Record<string, unknown>,
    callback: (
      result: {
        routes?: Array<{
          overview_path?: Array<{ lat: () => number; lng: () => number }>;
          legs?: Array<{ distance?: { value?: number } }>;
        }>;
      } | null,
      status: string
    ) => void
  ) => void;
}

declare global {
  interface Window {
    google?: {
      maps?: {
        importLibrary?: (name: string) => Promise<Record<string, unknown>>;
        StreetViewPanorama?: LoadedStreetViewLib['StreetViewPanorama'];
        StreetViewService?: LoadedStreetViewLib['StreetViewService'];
      };
    };
    gm_authFailure?: () => void;
    __keelungGmapsReady?: () => void;
  }
}

let loadedKey: string | null = null;
let loadingPromise: Promise<{ ok: boolean; lib?: LoadedStreetViewLib; error?: string }> | null = null;
let authFailed = false;

export function hasGoogleAuthFailed(): boolean {
  return authFailed;
}

export function resetGoogleMapsLoader() {
  loadedKey = null;
  loadingPromise = null;
  authFailed = false;
}

async function resolveStreetViewLibrary(): Promise<{ ok: boolean; lib?: LoadedStreetViewLib; error?: string }> {
  if (authFailed) {
    return {
      ok: false,
      error: 'Google 驗證失敗（gm_authFailure）：請確認 API Key 正確、已啟用 Maps JavaScript API、已綁定計費帳戶，且未封鎖 localhost:5173。',
    };
  }
  const gmaps = window.google?.maps;
  if (!gmaps) {
    return { ok: false, error: '無法載入 Google Maps JS SDK，請檢查網路連線。' };
  }

  // Prefer modern Google Maps JS importLibrary('streetView')
  if (typeof gmaps.importLibrary === 'function') {
    try {
      const svLib = (await gmaps.importLibrary('streetView')) as unknown as LoadedStreetViewLib;
      if (svLib?.StreetViewPanorama && svLib?.StreetViewService) {
        return { ok: true, lib: svLib };
      }
    } catch (err) {
      return {
        ok: false,
        error: `載入 StreetView 模組失敗：${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }

  // Classic fallback
  if (gmaps.StreetViewPanorama && gmaps.StreetViewService) {
    return {
      ok: true,
      lib: {
        StreetViewPanorama: gmaps.StreetViewPanorama,
        StreetViewService: gmaps.StreetViewService,
      },
    };
  }

  return { ok: false, error: 'Google Maps SDK 未回傳 StreetViewPanorama 介面。' };
}

export function loadGoogleStreetViewLib(
  apiKey: string
): Promise<{ ok: boolean; lib?: LoadedStreetViewLib; error?: string }> {
  const cleanKey = apiKey.trim();
  if (!cleanKey) {
    return Promise.resolve({ ok: false, error: '尚未設定 API Key' });
  }

  if (loadedKey === cleanKey && loadingPromise && !authFailed) {
    return loadingPromise;
  }

  authFailed = false;
  loadedKey = cleanKey;

  window.gm_authFailure = () => {
    authFailed = true;
  };

  loadingPromise = new Promise((resolve) => {
    // If already loaded with the same key
    const existing = document.getElementById('keelung-gmaps-sdk');
    if (existing) existing.remove();

    const timeout = window.setTimeout(() => {
      resolve({ ok: false, error: '載入 Google Maps API 逾時（請確認網路或代理伺服器可連線 maps.googleapis.com）。' });
    }, 12000);

    window.__keelungGmapsReady = () => {
      window.clearTimeout(timeout);
      resolveStreetViewLibrary().then(resolve);
    };

    const script = document.createElement('script');
    script.id = 'keelung-gmaps-sdk';
    script.async = true;
    script.defer = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      cleanKey
    )}&v=weekly&loading=async&language=zh-TW&region=TW&callback=__keelungGmapsReady`;
    script.onerror = () => {
      window.clearTimeout(timeout);
      resolve({ ok: false, error: '無法下載 maps.googleapis.com 腳本（可能被防火牆或網路阻擋）。' });
    };
    document.head.appendChild(script);
  });

  return loadingPromise;
}

export async function loadGoogleRoutesLib(
  apiKey: string
): Promise<{ ok: boolean; DirectionsService?: new () => GoogleDirectionsService }> {
  const base = await loadGoogleStreetViewLib(apiKey);
  if (!base.ok || !window.google?.maps) return { ok: false };
  try {
    if (typeof window.google.maps.importLibrary === 'function') {
      const lib = (await window.google.maps.importLibrary('routes')) as {
        DirectionsService?: new () => GoogleDirectionsService;
      };
      if (lib?.DirectionsService) {
        return { ok: true, DirectionsService: lib.DirectionsService };
      }
    }
    const classic = (window.google.maps as unknown as {
      DirectionsService?: new () => GoogleDirectionsService;
    }).DirectionsService;
    if (classic) return { ok: true, DirectionsService: classic };
  } catch {
    return { ok: false };
  }
  return { ok: false };
}

/** Calculate forward compass heading (0-359 deg) from GPS point A to GPS point B */
export function computeHeadingDeg(from: [number, number], to: [number, number]): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const toDeg = (r: number) => (r * 180) / Math.PI;
  const lat1 = toRad(from[0]);
  const lat2 = toRad(to[0]);
  const dLon = toRad(to[1] - from[1]);
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

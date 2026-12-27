import type { Coord, GpxStore, MapState, RouteItem } from "../types";

export const DEFAULT_MAP_STATE: MapState = {
  centerLat: 43.78,
  centerLon: 18.41,
  zoom: 11,
};

export function loadGpxStore(): GpxStore {
  try {
    const raw = localStorage.getItem("gpx");
    if (raw) {
      return JSON.parse(raw) as GpxStore;
    }
  } catch {
    return {};
  }
  return {};
}

export function saveGpxStore(data: GpxStore): boolean {
  try {
    localStorage.setItem("gpx", JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function loadThemePreference(): boolean {
  try {
    return localStorage.getItem("theme") === "dark";
  } catch {
    return false;
  }
}

export function saveThemePreference(isDark: boolean): void {
  try {
    localStorage.setItem("theme", isDark ? "dark" : "light");
  } catch {
    return;
  }
}

export function countGpxTracks(gpxStore: GpxStore): number {
  let total = 0;
  for (const key in gpxStore) {
    if (gpxStore[key]) {
      total += 1;
    }
  }
  return total;
}

export function parseGPX(text: string): Coord[] {
  const points: Coord[] = [];
  const tagPattern = /<(trkpt|rtept)([^>]*)>/gi;
  const latPattern = /lat=["']([^"']+)["']/i;
  const lonPattern = /lon=["']([^"']+)["']/i;
  let match = tagPattern.exec(text);

  while (match !== null) {
    const attrs = match[2];
    const latMatch = latPattern.exec(attrs);
    const lonMatch = lonPattern.exec(attrs);

    if (latMatch && lonMatch) {
      const lat = Number(latMatch[1]);
      const lon = Number(lonMatch[1]);
      if (!isNaN(lat) && !isNaN(lon)) {
        points.push([lat, lon]);
      }
    }
    match = tagPattern.exec(text);
  }
  return points;
}

export function calculateGpxDistance(points: Coord[]): number {
  if (!points || points.length < 2) {
    return 0;
  }
  let totalKm = 0;
  for (let i = 1; i < points.length; i++) {
    const lat1 = points[i - 1][0];
    const lon1 = points[i - 1][1];
    const lat2 = points[i][0];
    const lon2 = points[i][1];
    const dLatKm = (lat2 - lat1) * 111.32;
    const avgLatRad = ((lat1 + lat2) / 2) * (3.14159265 / 180);
    const dLonKm = (lon2 - lon1) * 111.32 * Math.cos(avgLatRad);
    totalKm += Math.sqrt(dLatKm * dLatKm + dLonKm * dLonKm);
  }
  return totalKm;
}

export function lonToTileX(lon: number, zoom: number): number {
  return ((lon + 180) / 360) * Math.pow(2, zoom);
}

export function latToTileY(lat: number, zoom: number): number {
  const rad = (lat * Math.PI) / 180;
  return (
    ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) *
    Math.pow(2, zoom)
  );
}

export function tileXToLon(tx: number, zoom: number): number {
  return (tx / Math.pow(2, zoom)) * 360 - 180;
}

export function tileYToLat(ty: number, zoom: number): number {
  const n = Math.PI - (2 * Math.PI * ty) / Math.pow(2, zoom);
  return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
}

export function projectToPixels(
  lat: number,
  lon: number,
  vw: number,
  vh: number,
  centerTx: number,
  centerTy: number,
  zoom: number
): { x: number; y: number } {
  const tx = lonToTileX(lon, zoom);
  const ty = latToTileY(lat, zoom);
  return {
    x: vw / 2 + (tx - centerTx) * 256,
    y: vh / 2 + (ty - centerTy) * 256,
  };
}

export function zoomMapAtPoint(
  prev: MapState,
  requestedZoom: number,
  mouseX: number,
  mouseY: number,
  vw: number,
  vh: number
): MapState {
  let newZoom = requestedZoom;
  if (newZoom < 9) newZoom = 9;
  if (newZoom > 16) newZoom = 16;
  if (newZoom === prev.zoom) return prev;

  const oldZ = prev.zoom;
  const centerTx = lonToTileX(prev.centerLon, oldZ);
  const centerTy = latToTileY(prev.centerLat, oldZ);

  const targetLon = tileXToLon(centerTx + (mouseX - vw / 2) / 256, oldZ);
  const targetLat = tileYToLat(centerTy + (mouseY - vh / 2) / 256, oldZ);

  const newTargetTx = lonToTileX(targetLon, newZoom);
  const newTargetTy = latToTileY(targetLat, newZoom);

  return {
    centerLon: tileXToLon(newTargetTx - (mouseX - vw / 2) / 256, newZoom),
    centerLat: tileYToLat(newTargetTy - (mouseY - vh / 2) / 256, newZoom),
    zoom: newZoom,
  };
}

export function focusMapStateOnRoute(
  route: RouteItem,
  gpxPoints: Coord[] | undefined,
  vw: number,
  vh: number
): MapState {
  if (gpxPoints && gpxPoints.length > 0) {
    let minLat = gpxPoints[0][0];
    let maxLat = gpxPoints[0][0];
    let minLon = gpxPoints[0][1];
    let maxLon = gpxPoints[0][1];

    for (let i = 1; i < gpxPoints.length; i++) {
      if (gpxPoints[i][0] < minLat) minLat = gpxPoints[i][0];
      if (gpxPoints[i][0] > maxLat) maxLat = gpxPoints[i][0];
      if (gpxPoints[i][1] < minLon) minLon = gpxPoints[i][1];
      if (gpxPoints[i][1] > maxLon) maxLon = gpxPoints[i][1];
    }

    let chosenZoom = 11;
    for (let z = 15; z >= 10; z--) {
      const spanX =
        Math.abs(lonToTileX(maxLon, z) - lonToTileX(minLon, z)) * 256;
      const spanY =
        Math.abs(latToTileY(minLat, z) - latToTileY(maxLat, z)) * 256;
      if (spanX < vw * 0.72 && spanY < vh * 0.55) {
        chosenZoom = z;
        break;
      }
    }

    return {
      centerLat: (minLat + maxLat) / 2,
      centerLon: (minLon + maxLon) / 2,
      zoom: chosenZoom,
    };
  }

  return {
    centerLat: route.pos[0] - 0.008,
    centerLon: route.pos[1],
    zoom: 13,
  };
}
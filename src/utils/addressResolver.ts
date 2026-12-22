import { StopNode } from '../data/tgsrtcRoutes';
import { ExactPlaceLocation } from './googleMapsHelpers';

export interface ResolvedAddress {
  stop: StopNode;
  query: string;
  matchKind: 'exact_stop' | 'alias_or_area' | 'nearest_via_map';
  distanceKm?: number;
  resolvedPlaceLabel?: string;
  exactLocation?: ExactPlaceLocation;
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[.,/()\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function scoreStopMatch(stop: StopNode, qNorm: string): number {
  if (!qNorm) return stop.isHub ? 10 : 1;

  const nameNorm = normalize(stop.name);
  const shortName = normalize(
    stop.name
      .replace(/ Bus Station/i, '')
      .replace(/, Hyderabad/i, '')
      .replace(/ X Roads/i, '')
  );
  const districtNorm = normalize(stop.district);
  const regionNorm = normalize(stop.region);
  const aliases = (stop.aliases ?? []).map(normalize);

  if (nameNorm === qNorm || shortName === qNorm || stop.id === qNorm) {
    return 1000;
  }
  if (aliases.includes(qNorm)) {
    return 950;
  }
  if (shortName.startsWith(qNorm) || nameNorm.startsWith(qNorm)) {
    return 820;
  }
  if (aliases.some((a) => a.startsWith(qNorm))) {
    return 780;
  }
  if (nameNorm.includes(qNorm)) {
    return 650;
  }
  if (aliases.some((a) => a.includes(qNorm))) {
    return 600;
  }
  const qTokens = qNorm.split(' ').filter((t) => t.length >= 3);
  const haystack = [nameNorm, districtNorm, regionNorm, ...aliases].join(' ');
  const tokenHits = qTokens.reduce(
    (count, token) => count + (haystack.includes(token) ? 1 : 0),
    0
  );

  if (qTokens.length >= 2 && tokenHits === qTokens.length) {
    return 920 + (stop.isHub ? 10 : 0);
  }
  if (
    (shortName.length >= 5 && qNorm.includes(shortName)) ||
    (nameNorm.length >= 5 && qNorm.includes(nameNorm))
  ) {
    return 800;
  }
  if (aliases.some((a) => a.length >= 5 && qNorm.includes(a))) {
    return 780;
  }
  if (regionNorm.includes(qNorm)) {
    return 460;
  }
  if (districtNorm.includes(qNorm)) {
    return stop.isHub ? 420 : 340;
  }

  if (qTokens.length >= 2 && tokenHits > 0) {
    const ratio = tokenHits / qTokens.length;
    if (tokenHits >= 2 || ratio >= 0.5) {
      return Math.round(320 * ratio) + (stop.isHub ? 20 : 0);
    }
  } else if (qTokens.length === 1 && tokenHits === 1) {
    return 300 + (stop.isHub ? 20 : 0);
  }

  return 0;
}

function baseVillageKey(name: string): string {
  return normalize(
    name
      .replace(/\(.*?\)/g, '')
      .replace(/twd\s+afzalgunj/i, '')
      .replace(/bus station/i, '')
      .replace(/bus stand/i, '')
      .replace(/x roads/i, '')
  );
}

/**
 * Returns other stops in the dataset sharing the same base village/town name
 * (e.g. Kondareddypally in Vangoor vs Keshampet vs Maheshwaram corridor).
 */
export function findSameNameAlternates(
  stop: StopNode | null | undefined,
  stops: StopNode[]
): StopNode[] {
  if (!stop) return [];
  const key = baseVillageKey(stop.name);
  if (key.length < 5) return [];
  return stops.filter((s) => s.id !== stop.id && baseVillageKey(s.name) === key);
}

export function searchStops(
  query: string,
  stops: StopNode[],
  excludeId?: string
): StopNode[] {
  const qNorm = normalize(query);
  const filtered = stops.filter((s) => s.id !== excludeId);

  if (!qNorm) {
    return filtered;
  }

  return filtered
    .map((stop) => ({ stop, score: scoreStopMatch(stop, qNorm) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (Boolean(b.stop.isHub) !== Boolean(a.stop.isHub)) {
        return b.stop.isHub ? 1 : -1;
      }
      return a.stop.name.localeCompare(b.stop.name);
    })
    .map((item) => item.stop);
}

export function findNearestStop(
  lat: number,
  lng: number,
  stops: StopNode[],
  excludeId?: string
): { stop: StopNode; distanceKm: number } | null {
  let best: StopNode | null = null;
  let bestDist = Infinity;

  for (const stop of stops) {
    if (stop.id === excludeId) continue;
    const d = haversineKm(lat, lng, stop.lat, stop.lng);
    if (d < bestDist) {
      bestDist = d;
      best = stop;
    }
  }

  return best ? { stop: best, distanceKm: bestDist } : null;
}

export function matchGooglePlaceToStop(
  place: ExactPlaceLocation,
  stops: StopNode[],
  excludeId?: string
): ResolvedAddress | null {
  const qNorm = normalize(place.label);

  // Check if the Google Place label cleanly matches an exact local stop name or alias
  // while respecting nearby disambiguation (e.g. avoid confusing Kondareddypally villages).
  const scored = stops
    .filter((s) => s.id !== excludeId)
    .map((stop) => ({
      stop,
      score: scoreStopMatch(stop, qNorm),
      distKm: haversineKm(place.lat, place.lng, stop.lat, stop.lng),
    }))
    .filter((item) => item.score >= 780 && item.distKm <= 12)
    .sort((a, b) => a.distKm - b.distKm);

  if (scored.length > 0) {
    const best = scored[0];
    if (best.distKm <= 1.8) {
      return {
        stop: best.stop,
        query: place.label,
        matchKind: 'exact_stop',
        resolvedPlaceLabel: place.label,
        exactLocation: place,
      };
    }
    return {
      stop: best.stop,
      query: place.label,
      matchKind: 'nearest_via_map',
      distanceKm: Math.round(best.distKm * 10) / 10,
      resolvedPlaceLabel: place.label,
      exactLocation: place,
    };
  }

  const nearest = findNearestStop(place.lat, place.lng, stops, excludeId);
  if (!nearest) return null;

  const roundedDist = Math.round(nearest.distanceKm * 10) / 10;
  return {
    stop: nearest.stop,
    query: place.label,
    matchKind: roundedDist <= 1.5 ? 'exact_stop' : 'nearest_via_map',
    distanceKm: roundedDist <= 1.5 ? undefined : roundedDist,
    resolvedPlaceLabel: place.formattedAddress
      ? place.formattedAddress.split(',').slice(0, 2).join(',').trim()
      : place.label,
    exactLocation: place,
  };
}

export async function resolveAddressToStop(
  rawQuery: string,
  stops: StopNode[],
  excludeId?: string
): Promise<ResolvedAddress | null> {
  const trimmed = rawQuery.trim();
  if (!trimmed) return null;

  const qNorm = normalize(trimmed);

  const scored = stops
    .filter((s) => s.id !== excludeId)
    .map((stop) => ({ stop, score: scoreStopMatch(stop, qNorm) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length > 0) {
    const top = scored[0];
    return {
      stop: top.stop,
      query: trimmed,
      matchKind: top.score >= 820 ? 'exact_stop' : 'alias_or_area',
    };
  }

  return null;
}

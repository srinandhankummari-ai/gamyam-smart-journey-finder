export const GMP_QUOTA_EVENT = 'gmp-quota-exceeded';

export const GMP_ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';

export const GMP_QUOTA_HELP_URL =
  'https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors';

export const TELANGANA_CENTER = { lat: 17.85, lng: 79.1 };

export const TELANGANA_BOUNDS = {
  south: 15.8,
  west: 77.2,
  north: 19.95,
  east: 81.4,
};

export interface ComputedRouteSummary {
  distanceMeters: number;
  durationMillis: number;
  encodedLegs: number;
}

export interface ExactPlaceLocation {
  lat: number;
  lng: number;
  label: string;
  formattedAddress?: string;
  placeId?: string;
}

export function getGoogleMapsApiKey(): string {
  const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  if (typeof key !== 'string') return '';
  const trimmed = key.trim();
  if (!trimmed || trimmed === 'MY_GOOGLE_MAPS_API_KEY') return '';
  return trimmed;
}

export function isQuotaError(err: unknown): boolean {
  if (!err) return false;
  const text =
    err instanceof Error
      ? `${err.name} ${err.message}`
      : typeof err === 'object'
        ? JSON.stringify(err)
        : String(err);

  return /RESOURCE_EXHAUSTED|OVER_QUERY_LIMIT|OverQuotaMapError|QuotaExceeded|429/i.test(
    text
  );
}

export function emitQuotaExceeded(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(GMP_QUOTA_EVENT));
  }
}

export function isWithinTelangana(lat: number, lng: number): boolean {
  return (
    lat >= TELANGANA_BOUNDS.south - 0.15 &&
    lat <= TELANGANA_BOUNDS.north + 0.15 &&
    lng >= TELANGANA_BOUNDS.west - 0.15 &&
    lng <= TELANGANA_BOUNDS.east + 0.15
  );
}

export function formatRoadDistance(distanceMeters: number): string {
  if (!Number.isFinite(distanceMeters) || distanceMeters <= 0) return '—';
  const km = distanceMeters / 1000;
  return km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km)} km`;
}

export function formatRoadDuration(durationMillis: number): string {
  if (!Number.isFinite(durationMillis) || durationMillis <= 0) return '—';
  const totalMins = Math.round(durationMillis / 60000);
  if (totalMins < 60) return `${totalMins}m`;
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return mins === 0 ? `${hours}h` : `${hours}h ${mins}m`;
}

// Session-scoped in-memory route summary cache (cleared on page reload; never stored > 30 days)
const sessionRouteCache: Record<string, ComputedRouteSummary> = {};

export function getCachedRouteSummary(
  key: string
): ComputedRouteSummary | null {
  return sessionRouteCache[key] ?? null;
}

export function setCachedRouteSummary(
  key: string,
  summary: ComputedRouteSummary
): void {
  sessionRouteCache[key] = summary;
}

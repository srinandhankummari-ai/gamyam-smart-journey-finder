import {
  GMP_ATTRIBUTION_ID,
  emitQuotaExceeded,
  isQuotaError,
} from './googleMapsHelpers';

export interface LiveTransitStep {
  id: string;
  mode: 'TRANSIT' | 'WALK' | 'OTHER';
  lineShortName: string | null;
  lineName: string | null;
  vehicleName: string | null;
  agencyName: string | null;
  headsign: string | null;
  color: string;
  textColor: string;
  departureStop: string | null;
  arrivalStop: string | null;
  departureStopLocation: google.maps.LatLngLiteral | null;
  arrivalStopLocation: google.maps.LatLngLiteral | null;
  departureTimeLabel: string | null;
  arrivalTimeLabel: string | null;
  stopCount: number;
  distanceMeters: number;
  durationMillis: number;
  instructions: string | null;
  path: google.maps.LatLngLiteral[];
}

export interface LiveTransitOption {
  id: string;
  originLabel: string;
  destinationLabel: string;
  isDirect: boolean;
  transferCount: number;
  transitLegCount: number;
  distanceMeters: number;
  durationMillis: number;
  departureTimeLabel: string | null;
  arrivalTimeLabel: string | null;
  primaryLineLabel: string;
  steps: LiveTransitStep[];
  overallPath: google.maps.LatLngLiteral[];
}

const transitSessionCache = new Map<string, LiveTransitOption[]>();

function toLatLngLiteral(
  pt:
    | google.maps.LatLng
    | google.maps.LatLngAltitude
    | google.maps.LatLngLiteral
    | null
    | undefined
): google.maps.LatLngLiteral | null {
  if (!pt) return null;
  const rawLat = pt.lat;
  const rawLng = pt.lng;
  const lat = typeof rawLat === 'function' ? rawLat.call(pt) : Number(rawLat);
  const lng = typeof rawLng === 'function' ? rawLng.call(pt) : Number(rawLng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { lat, lng };
}

function formatDate12h(date: Date | null | undefined): string | null {
  if (!date || !(date instanceof Date) || Number.isNaN(date.getTime())) {
    return null;
  }
  const h24 = date.getHours();
  const mins = date.getMinutes();
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(mins).padStart(2, '0')} ${period}`;
}

export function buildTransitCacheKey(
  origin: google.maps.LatLngLiteral,
  destination: google.maps.LatLngLiteral
): string {
  // Bucket by 5-minute intervals so rapid re-selections stay cached during the session
  const fiveMinBucket = Math.floor(Date.now() / (5 * 60 * 1000));
  return `${origin.lat.toFixed(4)},${origin.lng.toFixed(4)}->${destination.lat.toFixed(4)},${destination.lng.toFixed(4)}:${fiveMinBucket}`;
}

export function getCachedLiveTransit(
  origin: google.maps.LatLngLiteral,
  destination: google.maps.LatLngLiteral
): LiveTransitOption[] | null {
  const key = buildTransitCacheKey(origin, destination);
  return transitSessionCache.get(key) ?? null;
}

export async function fetchGoogleTransitRoutes(
  routesLib: google.maps.RoutesLibrary,
  origin: google.maps.LatLngLiteral,
  destination: google.maps.LatLngLiteral,
  originLabel: string,
  destinationLabel: string
): Promise<LiveTransitOption[]> {
  const cacheKey = buildTransitCacheKey(origin, destination);
  const cached = transitSessionCache.get(cacheKey);
  if (cached) return cached;

  try {
    const response = await routesLib.Route.computeRoutes({
      origin,
      destination,
      travelMode: 'TRANSIT',
      computeAlternativeRoutes: true,
      language: 'en',
      region: 'IN',
      internalUsageAttributionIds: [GMP_ATTRIBUTION_ID],
      fields: [
        'path',
        'distanceMeters',
        'durationMillis',
        'localizedValues',
        'legs',
      ],
    });

    const rawRoutes = response.routes ?? [];
    const options: LiveTransitOption[] = [];

    rawRoutes.forEach((route, rIdx) => {
      const legs = route.legs ?? [];
      const steps: LiveTransitStep[] = [];
      let stepSeq = 0;

      for (const leg of legs) {
        const legSteps = leg.steps ?? [];
        for (const step of legSteps) {
          const td = step.transitDetails;
          const isTransit = step.travelMode === 'TRANSIT' || Boolean(td);
          const isWalk = !isTransit && step.travelMode === 'WALKING';

          const stepPath: google.maps.LatLngLiteral[] = [];
          if (step.path && step.path.length > 0) {
            for (const p of step.path) {
              const lit = toLatLngLiteral(p);
              if (lit) stepPath.push(lit);
            }
          }

          if (isTransit && td) {
            const line = td.transitLine;
            const agency = line?.agencies?.[0]?.name ?? null;
            const lineColor = line?.color || '#0F766E';
            const lineTextColor = line?.textColor || '#FFFFFF';
            const vehicleName = line?.vehicle?.name ?? 'Bus';

            steps.push({
              id: `r${rIdx}-s${stepSeq++}`,
              mode: 'TRANSIT',
              lineShortName: line?.shortName ?? null,
              lineName: line?.name ?? null,
              vehicleName,
              agencyName: agency,
              headsign: td.headsign ?? null,
              color: lineColor,
              textColor: lineTextColor,
              departureStop: td.departureStop?.name ?? null,
              arrivalStop: td.arrivalStop?.name ?? null,
              departureStopLocation: toLatLngLiteral(td.departureStop?.location),
              arrivalStopLocation: toLatLngLiteral(td.arrivalStop?.location),
              departureTimeLabel: formatDate12h(td.departureTime),
              arrivalTimeLabel: formatDate12h(td.arrivalTime),
              stopCount: td.stopCount ?? 0,
              distanceMeters: step.distanceMeters ?? 0,
              durationMillis: step.staticDurationMillis ?? 0,
              instructions: step.instructions ?? null,
              path: stepPath,
            });
          } else {
            // Skip tiny zero-distance walking connectors for cleaner display
            const dist = step.distanceMeters ?? 0;
            if (isWalk && dist < 30 && steps.length > 0) continue;

            steps.push({
              id: `r${rIdx}-s${stepSeq++}`,
              mode: isWalk ? 'WALK' : 'OTHER',
              lineShortName: null,
              lineName: null,
              vehicleName: isWalk ? 'Walk' : null,
              agencyName: null,
              headsign: null,
              color: '#64748B',
              textColor: '#FFFFFF',
              departureStop: null,
              arrivalStop: null,
              departureStopLocation: toLatLngLiteral(step.startLocation),
              arrivalStopLocation: toLatLngLiteral(step.endLocation),
              departureTimeLabel: null,
              arrivalTimeLabel: null,
              stopCount: 0,
              distanceMeters: dist,
              durationMillis: step.staticDurationMillis ?? 0,
              instructions: step.instructions ?? null,
              path: stepPath,
            });
          }
        }
      }

      const transitSteps = steps.filter((s) => s.mode === 'TRANSIT');
      if (transitSteps.length === 0) return;

      const overallPath: google.maps.LatLngLiteral[] = [];
      if (route.path && route.path.length > 0) {
        for (const p of route.path) {
          const lit = toLatLngLiteral(p);
          if (lit) overallPath.push(lit);
        }
      }

      const firstTransit = transitSteps[0];
      const lastTransit = transitSteps[transitSteps.length - 1];
      const primaryLineLabel = transitSteps
        .map((s) => s.lineShortName || s.lineName || s.vehicleName || 'Transit')
        .join(' → ');

      options.push({
        id: `gtransit-${rIdx}-${primaryLineLabel.replace(/\s+/g, '')}-${route.durationMillis ?? 0}`,
        originLabel,
        destinationLabel,
        isDirect: transitSteps.length === 1,
        transferCount: Math.max(0, transitSteps.length - 1),
        transitLegCount: transitSteps.length,
        distanceMeters: route.distanceMeters ?? 0,
        durationMillis: route.durationMillis ?? 0,
        departureTimeLabel: firstTransit.departureTimeLabel,
        arrivalTimeLabel: lastTransit.arrivalTimeLabel,
        primaryLineLabel,
        steps,
        overallPath,
      });
    });

    // Enforce direct-first priority, then shortest total duration
    options.sort((a, b) => {
      if (a.transferCount !== b.transferCount) {
        return a.transferCount - b.transferCount;
      }
      return a.durationMillis - b.durationMillis;
    });

    transitSessionCache.set(cacheKey, options);
    return options;
  } catch (err: unknown) {
    if (isQuotaError(err)) {
      emitQuotaExceeded();
    }
    throw err;
  }
}

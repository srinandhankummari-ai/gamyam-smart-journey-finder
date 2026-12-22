import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { AlertCircle, Bus, Loader2, Navigation, Route as RouteIcon } from 'lucide-react';
import { RouteMeta, StopNode, TransitDataset } from '../data/tgsrtcRoutes';
import { ResolvedAddress } from '../utils/addressResolver';
import {
  ExactPlaceLocation,
  GMP_ATTRIBUTION_ID,
  TELANGANA_CENTER,
  emitQuotaExceeded,
  formatRoadDistance,
  formatRoadDuration,
  getCachedRouteSummary,
  isQuotaError,
  setCachedRouteSummary,
} from '../utils/googleMapsHelpers';
import {
  JourneyOption,
  estimateTripPosition,
  formatDuration,
  formatTime12h,
  getSimulatedLiveStatus,
  getStopName,
} from '../utils/journeyFinder';
import { LiveTransitOption } from '../utils/googleTransit';

export interface RoadRouteMetrics {
  journeyId: string;
  distanceMeters: number;
  durationMillis: number;
}

interface GoogleRouteMapProps {
  dataset: TransitDataset;
  stopMap: Record<string, StopNode>;
  routesMeta: Record<string, RouteMeta>;
  selectedJourney: JourneyOption | null;
  selectedLiveTransit?: LiveTransitOption | null;
  sourceId: string;
  destinationId: string;
  fromResolution: ResolvedAddress | null;
  toResolution: ResolvedAddress | null;
  referenceMins: number;
  onSetAsFrom?: (stopId: string) => void;
  onSetAsTo?: (stopId: string) => void;
  onRoadMetrics?: (metrics: RoadRouteMetrics | null) => void;
  onTransitCompareToggle?: () => void;
}

const LEG_COLORS = ['#0F766E', '#D97706', '#4338CA', '#0369A1'];

type ComputeRoutesPromise = ReturnType<
  typeof google.maps.routes.Route.computeRoutes
>;

interface SerializedLegSpec {
  key: string;
  origin: google.maps.LatLngLiteral;
  destination: google.maps.LatLngLiteral;
  intermediates: google.maps.LatLngLiteral[];
  color: string;
}

interface ConnectorSpec {
  key: string;
  from: google.maps.LatLngLiteral;
  to: google.maps.LatLngLiteral;
  label: string;
}

function sampleIntermediates(
  points: google.maps.LatLngLiteral[],
  maxCount: number
): google.maps.LatLngLiteral[] {
  if (points.length <= maxCount) return points;
  const out: google.maps.LatLngLiteral[] = [];
  const step = (points.length - 1) / (maxCount - 1);
  for (let i = 0; i < maxCount; i++) {
    out.push(points[Math.round(i * step)]);
  }
  return out;
}

interface ActiveInfoState {
  id: string;
  position: google.maps.LatLngLiteral;
  title: string;
  subtitle: string;
  note?: string;
  stopId?: string;
  roleLabel?: string;
}

interface RouteOverlayProps {
  journeyId: string;
  legSpecs: SerializedLegSpec[];
  connectors: ConnectorSpec[];
  compareTransit: boolean;
  onStatus: (status: {
    loading: boolean;
    error: string | null;
    metrics: RoadRouteMetrics | null;
    transitSummary: string | null;
  }) => void;
}

/**
 * Computes real road-following polylines for every leg of the selected bus
 * journey via the modern Routes library (`Route.computeRoutes`) and draws
 * dashed first-/last-mile connectors for Google-resolved villages.
 */
const JourneyRoutesLayer: React.FC<RouteOverlayProps> = ({
  journeyId,
  legSpecs,
  connectors,
  compareTransit,
  onStatus,
}) => {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');

  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const connectorLinesRef = useRef<google.maps.Polyline[]>([]);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{
    key: string;
    promise: Promise<{
      polylines: { path: google.maps.LatLngLiteral[]; color: string }[];
      distanceMeters: number;
      durationMillis: number;
      bounds: google.maps.LatLngBounds | null;
    }>;
  } | null>(null);

  const legSpecsRef = useRef(legSpecs);
  const connectorsRef = useRef(connectors);
  const onStatusRef = useRef(onStatus);
  const transitLastKeyRef = useRef<string | null>(null);

  useEffect(() => {
    legSpecsRef.current = legSpecs;
    connectorsRef.current = connectors;
    onStatusRef.current = onStatus;
  });

  const legsPrimitiveKey = legSpecs.map((l) => l.key).join('||');
  const connectorsPrimitiveKey = connectors.map((c) => c.key).join('||');

  // Render dashed first-/last-mile connectors directly via imperative Polyline refs
  useEffect(() => {
    connectorLinesRef.current.forEach((p) => p.setMap(null));
    connectorLinesRef.current = [];

    if (!map || !connectorsPrimitiveKey) return;

    const lines: google.maps.Polyline[] = [];
    for (const c of connectorsRef.current) {
      const line = new google.maps.Polyline({
        path: [c.from, c.to],
        strokeOpacity: 0,
        icons: [
          {
            icon: {
              path: 'M 0,-1 0,1',
              strokeOpacity: 0.9,
              strokeColor: '#0F766E',
              scale: 2.5,
            },
            offset: '0',
            repeat: '12px',
          },
        ],
        map,
      });
      lines.push(line);
    }
    connectorLinesRef.current = lines;

    return () => {
      connectorLinesRef.current.forEach((p) => p.setMap(null));
      connectorLinesRef.current = [];
    };
  }, [map, connectorsPrimitiveKey]);

  // Compute and draw road-following route polylines for each journey leg
  useEffect(() => {
    if (!legsPrimitiveKey || !journeyId) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;
      inFlightRef.current = null;
      onStatusRef.current({
        loading: false,
        error: null,
        metrics: null,
        transitSummary: null,
      });
      return;
    }

    if (!map || !routesLib) {
      return;
    }

    const requestKey = `${journeyId}::${legsPrimitiveKey}`;
    if (lastFetchedKeyRef.current === requestKey) {
      polylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) p.setMap(map);
      });
      return;
    }

    let cancelled = false;
    const reuse = inFlightRef.current?.key === requestKey;

    const buildPromise = () => {
      const specs = legSpecsRef.current;
      const promises: ComputeRoutesPromise[] = specs.map((spec) => {
        const req: google.maps.routes.ComputeRoutesRequest = {
          origin: spec.origin,
          destination: spec.destination,
          ...(spec.intermediates.length > 0
            ? {
                intermediates: spec.intermediates.map((location) => ({
                  location,
                })),
              }
            : {}),
          travelMode: 'DRIVING',
          internalUsageAttributionIds: [GMP_ATTRIBUTION_ID],
          fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
        };
        return routesLib.Route.computeRoutes(req);
      });

      return Promise.all(promises).then((responses) => {
        let totalDistance = 0;
        let totalDuration = 0;
        const collected: { path: google.maps.LatLngLiteral[]; color: string }[] = [];
        const combinedBounds = new google.maps.LatLngBounds();
        let hasBounds = false;

        responses.forEach((res, idx) => {
          const spec = specs[idx];
          const primary = res.routes?.[0];
          if (primary) {
            totalDistance += primary.distanceMeters ?? 0;
            totalDuration += primary.durationMillis ?? 0;
            if (primary.path && primary.path.length > 0) {
              const pathLiterals: google.maps.LatLngLiteral[] = primary.path.map(
                (pt: google.maps.LatLng | google.maps.LatLngAltitude | google.maps.LatLngLiteral) => {
                  const lat = typeof pt.lat === 'function' ? pt.lat() : pt.lat;
                  const lng = typeof pt.lng === 'function' ? pt.lng() : pt.lng;
                  return { lat, lng };
                }
              );
              collected.push({ path: pathLiterals, color: spec.color });
              pathLiterals.forEach((pt) => combinedBounds.extend(pt));
              hasBounds = true;
            } else {
              const fallback: google.maps.LatLngLiteral[] = [
                spec.origin,
                ...spec.intermediates,
                spec.destination,
              ];
              collected.push({ path: fallback, color: spec.color });
              fallback.forEach((pt) => combinedBounds.extend(pt));
              hasBounds = true;
            }
          }
        });

        return {
          polylines: collected,
          distanceMeters: totalDistance,
          durationMillis: totalDuration,
          bounds: hasBounds ? combinedBounds : null,
        };
      });
    };

    const activePromise =
      reuse && inFlightRef.current
        ? inFlightRef.current.promise
        : (() => {
            polylinesRef.current.forEach((p) => p.setMap(null));
            polylinesRef.current = [];
            lastFetchedKeyRef.current = null;
            const p = buildPromise();
            inFlightRef.current = { key: requestKey, promise: p };
            return p;
          })();

    const cached = getCachedRouteSummary(requestKey);
    onStatusRef.current({
      loading: true,
      error: null,
      metrics: cached
        ? {
            journeyId,
            distanceMeters: cached.distanceMeters,
            durationMillis: cached.durationMillis,
          }
        : null,
      transitSummary: null,
    });

    activePromise
      .then((result) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;

        polylinesRef.current.forEach((p) => p.setMap(null));
        const nextLines: google.maps.Polyline[] = [];

        result.polylines.forEach((seg, idx) => {
          const halo = new google.maps.Polyline({
            path: seg.path,
            strokeColor: '#FFFFFF',
            strokeOpacity: 0.9,
            strokeWeight: 8,
            zIndex: 10 + idx,
            map,
          });
          const stroke = new google.maps.Polyline({
            path: seg.path,
            strokeColor: seg.color,
            strokeOpacity: 0.95,
            strokeWeight: 5,
            zIndex: 20 + idx,
            map,
          });
          nextLines.push(halo, stroke);
        });

        polylinesRef.current = nextLines;

        if (result.bounds) {
          connectorsRef.current.forEach((c) => {
            result.bounds!.extend(c.from);
            result.bounds!.extend(c.to);
          });
          map.fitBounds(result.bounds, 56);
        }

        if (result.distanceMeters > 0) {
          setCachedRouteSummary(requestKey, {
            distanceMeters: result.distanceMeters,
            durationMillis: result.durationMillis,
            encodedLegs: result.polylines.length,
          });
        }

        onStatusRef.current({
          loading: false,
          error: null,
          metrics:
            result.distanceMeters > 0
              ? {
                  journeyId,
                  distanceMeters: result.distanceMeters,
                  durationMillis: result.durationMillis,
                }
              : null,
          transitSummary: null,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        // Latch on failure so failed/429 requests never auto-retry
        lastFetchedKeyRef.current = requestKey;

        if (isQuotaError(err)) {
          emitQuotaExceeded();
        }

        // Draw straight-line fallback corridor so the passenger still sees the route
        const fallbackLines: google.maps.Polyline[] = [];
        const bounds = new google.maps.LatLngBounds();
        legSpecsRef.current.forEach((spec, idx) => {
          const pts = [spec.origin, ...spec.intermediates, spec.destination];
          pts.forEach((p) => bounds.extend(p));
          fallbackLines.push(
            new google.maps.Polyline({
              path: pts,
              strokeColor: spec.color,
              strokeOpacity: 0.75,
              strokeWeight: 4,
              zIndex: 15 + idx,
              map,
            })
          );
        });
        polylinesRef.current = fallbackLines;
        map.fitBounds(bounds, 56);

        onStatusRef.current({
          loading: false,
          error: isQuotaError(err)
            ? 'Google Maps road routing quota reached — showing schematic corridor path.'
            : 'Could not load road geometry for this trip — showing stop-to-stop path.',
          metrics: null,
          transitSummary: null,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [map, routesLib, journeyId, legsPrimitiveKey]);

  // Optional one-shot Transit vs. Driving comparison when toggled
  useEffect(() => {
    if (!compareTransit || !routesLib || !legsPrimitiveKey) return;
    const specs = legSpecsRef.current;
    if (specs.length === 0) return;

    const first = specs[0].origin;
    const last = specs[specs.length - 1].destination;
    const tKey = `${first.lat},${first.lng}->${last.lat},${last.lng}:TRANSIT`;
    if (transitLastKeyRef.current === tKey) return;
    transitLastKeyRef.current = tKey;

    let cancelled = false;
    routesLib.Route.computeRoutes({
      origin: first,
      destination: last,
      travelMode: 'TRANSIT',
      fields: ['distanceMeters', 'durationMillis'],
    })
      .then(({ routes }) => {
        if (cancelled) return;
        const primary = routes?.[0];
        if (primary && primary.durationMillis) {
          onStatusRef.current({
            loading: false,
            error: null,
            metrics: getCachedRouteSummary(`${journeyId}::${legsPrimitiveKey}`)
              ? {
                  journeyId,
                  distanceMeters: getCachedRouteSummary(
                    `${journeyId}::${legsPrimitiveKey}`
                  )!.distanceMeters,
                  durationMillis: getCachedRouteSummary(
                    `${journeyId}::${legsPrimitiveKey}`
                  )!.durationMillis,
                }
              : null,
            transitSummary: `Google Transit estimate: ${formatRoadDuration(primary.durationMillis)}${primary.distanceMeters ? ` · ${formatRoadDistance(primary.distanceMeters)}` : ''}`,
          });
        } else {
          onStatusRef.current({
            loading: false,
            error: null,
            metrics: getCachedRouteSummary(`${journeyId}::${legsPrimitiveKey}`)
              ? {
                  journeyId,
                  distanceMeters: getCachedRouteSummary(
                    `${journeyId}::${legsPrimitiveKey}`
                  )!.distanceMeters,
                  durationMillis: getCachedRouteSummary(
                    `${journeyId}::${legsPrimitiveKey}`
                  )!.durationMillis,
                }
              : null,
            transitSummary:
              'Google Transit has no live bus coverage for this rural corridor — rely on the TGSRTC priority results above.',
          });
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (isQuotaError(err)) emitQuotaExceeded();
        onStatusRef.current({
          loading: false,
          error: null,
          metrics: getCachedRouteSummary(`${journeyId}::${legsPrimitiveKey}`)
            ? {
                journeyId,
                distanceMeters: getCachedRouteSummary(
                  `${journeyId}::${legsPrimitiveKey}`
                )!.distanceMeters,
                durationMillis: getCachedRouteSummary(
                  `${journeyId}::${legsPrimitiveKey}`
                )!.durationMillis,
              }
            : null,
          transitSummary:
            'Google Transit is unavailable for this pair — showing TGSRTC corridor timings.',
        });
      });

    return () => {
      cancelled = true;
    };
  }, [compareTransit, routesLib, legsPrimitiveKey, journeyId]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      connectorLinesRef.current.forEach((p) => p.setMap(null));
      connectorLinesRef.current = [];
    };
  }, []);

  return null;
};

const LiveTransitOverlay: React.FC<{ option: LiveTransitOption | null }> = ({
  option,
}) => {
  const map = useMap();
  const linesRef = useRef<google.maps.Polyline[]>([]);

  useEffect(() => {
    linesRef.current.forEach((l) => l.setMap(null));
    linesRef.current = [];
    if (!map || !option) return;

    const nextLines: google.maps.Polyline[] = [];
    const bounds = new google.maps.LatLngBounds();
    let hasBounds = false;

    for (const step of option.steps) {
      const path =
        step.path.length >= 2
          ? step.path
          : step.departureStopLocation && step.arrivalStopLocation
            ? [step.departureStopLocation, step.arrivalStopLocation]
            : [];
      if (path.length < 2) continue;

      path.forEach((pt) => {
        bounds.extend(pt);
        hasBounds = true;
      });

      if (step.mode === 'TRANSIT') {
        nextLines.push(
          new google.maps.Polyline({
            path,
            strokeColor: '#FFFFFF',
            strokeOpacity: 0.9,
            strokeWeight: 8,
            zIndex: 30,
            map,
          }),
          new google.maps.Polyline({
            path,
            strokeColor: step.color || '#0284C7',
            strokeOpacity: 0.95,
            strokeWeight: 5,
            zIndex: 35,
            map,
          })
        );
      } else {
        nextLines.push(
          new google.maps.Polyline({
            path,
            strokeOpacity: 0,
            icons: [
              {
                icon: {
                  path: 'M 0,-1 0,1',
                  strokeOpacity: 0.85,
                  strokeColor: '#475569',
                  scale: 2.5,
                },
                offset: '0',
                repeat: '11px',
              },
            ],
            zIndex: 25,
            map,
          })
        );
      }
    }

    if (nextLines.length === 0 && option.overallPath.length >= 2) {
      option.overallPath.forEach((pt) => {
        bounds.extend(pt);
        hasBounds = true;
      });
      nextLines.push(
        new google.maps.Polyline({
          path: option.overallPath,
          strokeColor: '#0284C7',
          strokeOpacity: 0.95,
          strokeWeight: 5,
          zIndex: 35,
          map,
        })
      );
    }

    linesRef.current = nextLines;
    if (hasBounds) {
      map.fitBounds(bounds, 56);
    }

    return () => {
      linesRef.current.forEach((l) => l.setMap(null));
      linesRef.current = [];
    };
  }, [map, option]);

  return null;
};

interface MapViewportProps {
  sourceStop: StopNode | null;
  destStop: StopNode | null;
  hasJourney: boolean;
}

const IdleViewportController: React.FC<MapViewportProps> = ({
  sourceStop,
  destStop,
  hasJourney,
}) => {
  const map = useMap();

  useEffect(() => {
    if (!map || hasJourney) return;
    if (sourceStop && destStop) {
      const b = new google.maps.LatLngBounds();
      b.extend({ lat: sourceStop.lat, lng: sourceStop.lng });
      b.extend({ lat: destStop.lat, lng: destStop.lng });
      map.fitBounds(b, 64);
    } else if (sourceStop) {
      map.panTo({ lat: sourceStop.lat, lng: sourceStop.lng });
      map.setZoom(10);
    } else if (destStop) {
      map.panTo({ lat: destStop.lat, lng: destStop.lng });
      map.setZoom(10);
    }
  }, [map, sourceStop, destStop, hasJourney]);

  return null;
};

export const GoogleRouteMap: React.FC<GoogleRouteMapProps> = ({
  dataset,
  stopMap,
  routesMeta,
  selectedJourney,
  selectedLiveTransit = null,
  sourceId,
  destinationId,
  fromResolution,
  toResolution,
  referenceMins,
  onSetAsFrom,
  onSetAsTo,
  onRoadMetrics,
}) => {
  const [activeInfo, setActiveInfo] = useState<ActiveInfoState | null>(null);
  const [compareTransit, setCompareTransit] = useState(false);
  const [routeStatus, setRouteStatus] = useState<{
    loading: boolean;
    error: string | null;
    metrics: RoadRouteMetrics | null;
    transitSummary: string | null;
  }>({
    loading: false,
    error: null,
    metrics: null,
    transitSummary: null,
  });

  const onRoadMetricsRef = useRef(onRoadMetrics);
  useEffect(() => {
    onRoadMetricsRef.current = onRoadMetrics;
  });

  useEffect(() => {
    setCompareTransit(false);
    setActiveInfo(null);
  }, [selectedJourney?.id, selectedLiveTransit?.id]);

  useEffect(() => {
    onRoadMetricsRef.current?.(routeStatus.metrics);
  }, [routeStatus.metrics]);

  const legSpecs = useMemo<SerializedLegSpec[]>(() => {
    if (!selectedJourney) return [];
    return selectedJourney.legs
      .map((leg, idx) => {
        const nodes = leg.intermediateStops
          .map((ts) => stopMap[ts.stopId])
          .filter(Boolean);
        if (nodes.length < 2) return null;
        const origin = { lat: nodes[0].lat, lng: nodes[0].lng };
        const destination = {
          lat: nodes[nodes.length - 1].lat,
          lng: nodes[nodes.length - 1].lng,
        };
        const rawIntermediates = nodes
          .slice(1, -1)
          .map((n) => ({ lat: n.lat, lng: n.lng }));
        const intermediates = sampleIntermediates(rawIntermediates, 18);
        const key = `${leg.trip.tripId}:${origin.lat.toFixed(3)},${origin.lng.toFixed(3)}->${destination.lat.toFixed(3)},${destination.lng.toFixed(3)}:${intermediates.length}`;
        return {
          key,
          origin,
          destination,
          intermediates,
          color: LEG_COLORS[idx % LEG_COLORS.length],
        };
      })
      .filter((s): s is SerializedLegSpec => s !== null);
  }, [selectedJourney, stopMap]);

  const connectors = useMemo<ConnectorSpec[]>(() => {
    const out: ConnectorSpec[] = [];
    const fromLoc: ExactPlaceLocation | undefined = fromResolution?.exactLocation;
    if (
      fromLoc &&
      fromResolution?.stop &&
      fromResolution.distanceKm &&
      fromResolution.distanceKm > 0.4
    ) {
      out.push({
        key: `from:${fromLoc.lat.toFixed(4)},${fromLoc.lng.toFixed(4)}->${fromResolution.stop.id}`,
        from: { lat: fromLoc.lat, lng: fromLoc.lng },
        to: { lat: fromResolution.stop.lat, lng: fromResolution.stop.lng },
        label: `${fromLoc.label} → ${fromResolution.stop.name} (~${fromResolution.distanceKm} km)`,
      });
    }
    const toLoc: ExactPlaceLocation | undefined = toResolution?.exactLocation;
    if (
      toLoc &&
      toResolution?.stop &&
      toResolution.distanceKm &&
      toResolution.distanceKm > 0.4
    ) {
      out.push({
        key: `to:${toResolution.stop.id}->${toLoc.lat.toFixed(4)},${toLoc.lng.toFixed(4)}`,
        from: { lat: toResolution.stop.lat, lng: toResolution.stop.lng },
        to: { lat: toLoc.lat, lng: toLoc.lng },
        label: `${toResolution.stop.name} → ${toLoc.label} (~${toResolution.distanceKm} km)`,
      });
    }
    return out;
  }, [fromResolution, toResolution]);

  // Precompute which routes serve each stop for info windows
  const stopRoutesLookup = useMemo(() => {
    const lookup: Record<string, string[]> = {};
    for (const trip of dataset.trips) {
      for (const ts of trip.stops) {
        const list = lookup[ts.stopId] ?? [];
        if (!list.includes(trip.routeNumber)) {
          list.push(trip.routeNumber);
        }
        lookup[ts.stopId] = list;
      }
    }
    return lookup;
  }, [dataset.trips]);

  // Markers to render: journey stops when active, or major hubs when idle
  const markers = useMemo(() => {
    if (selectedLiveTransit) {
      return [];
    }
    if (!selectedJourney) {
      return dataset.stops
        .filter((s) => s.isHub || s.id === sourceId || s.id === destinationId)
        .map((stop) => ({
          id: `hub-${stop.id}`,
          stop,
          kind:
            stop.id === sourceId
              ? ('origin' as const)
              : stop.id === destinationId
                ? ('destination' as const)
                : ('hub' as const),
          roleLabel:
            stop.id === sourceId
              ? 'From Stop'
              : stop.id === destinationId
                ? 'To Stop'
                : 'Major Interchange Hub',
        }));
    }

    const transferIds = new Set(
      selectedJourney.transferPoints.map((t) => t.stopId)
    );
    const seen = new Set<string>();
    const list: {
      id: string;
      stop: StopNode;
      kind: 'origin' | 'destination' | 'transfer' | 'stop';
      roleLabel: string;
    }[] = [];

    selectedJourney.legs.forEach((leg) => {
      leg.intermediateStops.forEach((ts) => {
        if (seen.has(ts.stopId)) return;
        const stop = stopMap[ts.stopId];
        if (!stop) return;
        seen.add(ts.stopId);
        if (ts.stopId === sourceId) {
          list.push({
            id: ts.stopId,
            stop,
            kind: 'origin',
            roleLabel: `Board · ${formatTime12h(ts.time)}`,
          });
        } else if (ts.stopId === destinationId) {
          list.push({
            id: ts.stopId,
            stop,
            kind: 'destination',
            roleLabel: `Arrive · ${formatTime12h(ts.time)}`,
          });
        } else if (transferIds.has(ts.stopId)) {
          list.push({
            id: ts.stopId,
            stop,
            kind: 'transfer',
            roleLabel: `Transfer Hub · ${formatTime12h(ts.time)}`,
          });
        } else {
          list.push({
            id: ts.stopId,
            stop,
            kind: 'stop',
            roleLabel: `Bus ${leg.trip.routeNumber} · ${formatTime12h(ts.time)}`,
          });
        }
      });
    });

    return list;
  }, [dataset.stops, selectedJourney, selectedLiveTransit, stopMap, sourceId, destinationId]);

  // Simulated live GPS bus markers for active (en_route) legs — zero extra API calls
  const simulatedLiveBusMarkers = useMemo(() => {
    if (!selectedJourney || selectedLiveTransit) return [];
    const list: {
      id: string;
      routeNumber: string;
      position: google.maps.LatLngLiteral;
      statusKind: 'on_time' | 'slight_delay' | 'delayed';
      badgeText: string;
      statusLabel: string;
      nextStopName: string | null;
      adjustedEtaMins: number | null;
      lastPingSecs: number | null;
    }[] = [];

    for (const leg of selectedJourney.legs) {
      const est = estimateTripPosition(
        leg.intermediateStops,
        referenceMins,
        stopMap
      );
      if (est.status !== 'en_route') continue;
      const sim = getSimulatedLiveStatus(leg, est, referenceMins);
      if (!sim.isActive || sim.statusKind === 'upcoming' || sim.statusKind === 'completed') {
        continue;
      }
      const s0 = stopMap[leg.intermediateStops[est.currentSegmentIndex]?.stopId];
      const s1 = stopMap[leg.intermediateStops[est.currentSegmentIndex + 1]?.stopId];
      if (!s0 || !s1) continue;

      list.push({
        id: `sim-bus-${leg.trip.tripId}`,
        routeNumber: leg.trip.routeNumber,
        position: {
          lat: s0.lat + (s1.lat - s0.lat) * est.segmentProgress,
          lng: s0.lng + (s1.lng - s0.lng) * est.segmentProgress,
        },
        statusKind: sim.statusKind,
        badgeText: sim.badgeText,
        statusLabel: est.statusLabel,
        nextStopName: est.nextStopId ? getStopName(est.nextStopId, stopMap) : null,
        adjustedEtaMins: sim.adjustedEtaNextStopMins,
        lastPingSecs: sim.lastPingSecs,
      });
    }

    return list;
  }, [selectedJourney, selectedLiveTransit, referenceMins, stopMap]);

  const sourceStop = sourceId ? stopMap[sourceId] ?? null : null;
  const destStop = destinationId ? stopMap[destinationId] ?? null : null;

  return (
    <div className="space-y-3">
      {/* Status & Route Metrics Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {routeStatus.loading && (
            <span className="inline-flex items-center gap-1.5 text-teal-800 font-medium">
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              Calculating road route...
            </span>
          )}
          {selectedLiveTransit && (
            <>
              <span className="inline-flex items-center gap-1.5 font-semibold text-sky-900">
                <Bus className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
                Live Google Transit: {selectedLiveTransit.primaryLineLabel}
              </span>
              {selectedLiveTransit.distanceMeters > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{formatRoadDistance(selectedLiveTransit.distanceMeters)}</span>
                </>
              )}
              {selectedLiveTransit.durationMillis > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {formatRoadDuration(selectedLiveTransit.durationMillis)}
                  </span>
                </>
              )}
            </>
          )}
          {!selectedLiveTransit && !routeStatus.loading && selectedJourney && routeStatus.metrics && (
            <>
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                <RouteIcon className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                {formatRoadDistance(routeStatus.metrics.distanceMeters)} road distance
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                ~{formatRoadDuration(routeStatus.metrics.durationMillis)} driving reference
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-500">
                {simulatedLiveBusMarkers.length > 0
                  ? 'Simulated GPS active · Not live TGSRTC feed'
                  : 'Schedule-based bus estimate · Not live GPS'}
              </span>
            </>
          )}
          {!selectedLiveTransit && !selectedJourney && (
            <span>
              Showing major Telangana interchange hubs · Click any pin to set From or To
            </span>
          )}
        </div>

        {selectedJourney && !selectedLiveTransit && (
          <button
            type="button"
            onClick={() => setCompareTransit(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium transition-colors cursor-pointer"
          >
            <Bus className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
            <span>Compare Google Transit</span>
          </button>
        )}
      </div>

      {routeStatus.error && (
        <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-950 flex items-center gap-2">
          <AlertCircle className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
          <span>{routeStatus.error}</span>
        </div>
      )}

      {routeStatus.transitSummary && (
        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-700">
          {routeStatus.transitSummary}
        </div>
      )}

      {/* Interactive Google Map Canvas (explicit height CF2) */}
      <div className="h-[460px] sm:h-[520px] w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100 relative">
        <GoogleMap
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={[GMP_ATTRIBUTION_ID]}
          defaultCenter={TELANGANA_CENTER}
          defaultZoom={7}
          gestureHandling="greedy"
          streetViewControl={false}
          mapTypeControl={false}
          fullscreenControl={true}
          className="w-full h-full"
        >
          <IdleViewportController
            sourceStop={sourceStop}
            destStop={destStop}
            hasJourney={Boolean(selectedJourney || selectedLiveTransit)}
          />

          <JourneyRoutesLayer
            journeyId={selectedLiveTransit ? '' : (selectedJourney?.id ?? '')}
            legSpecs={selectedLiveTransit ? [] : legSpecs}
            connectors={selectedLiveTransit ? [] : connectors}
            compareTransit={selectedLiveTransit ? false : compareTransit}
            onStatus={setRouteStatus}
          />

          <LiveTransitOverlay option={selectedLiveTransit} />

          {/* Live Google Transit boarding & alighting markers */}
          {selectedLiveTransit &&
            selectedLiveTransit.steps
              .filter((s) => s.mode === 'TRANSIT')
              .flatMap((step, idx, arr) => {
                const pins: React.ReactNode[] = [];
                if (step.departureStopLocation) {
                  pins.push(
                    <AdvancedMarker
                      key={`lt-dep-${step.id}`}
                      position={step.departureStopLocation}
                      title={step.departureStop || 'Board'}
                      zIndex={55}
                      onClick={() =>
                        setActiveInfo({
                          id: `lt-dep-${step.id}`,
                          position: step.departureStopLocation!,
                          title: step.departureStop || 'Boarding Stop',
                          subtitle: `${step.vehicleName || 'Bus'} ${step.lineShortName || step.lineName || ''}${step.departureTimeLabel ? ` · ${step.departureTimeLabel}` : ''}`,
                          roleLabel: idx === 0 ? 'Board (Live Google Transit)' : 'Transfer Board',
                        })
                      }
                    >
                      <Pin
                        background={idx === 0 ? '#0F766E' : '#D97706'}
                        borderColor={idx === 0 ? '#115E59' : '#B45309'}
                        glyphColor="#FFFFFF"
                      />
                    </AdvancedMarker>
                  );
                }
                if (step.arrivalStopLocation && idx === arr.length - 1) {
                  pins.push(
                    <AdvancedMarker
                      key={`lt-arr-${step.id}`}
                      position={step.arrivalStopLocation}
                      title={step.arrivalStop || 'Arrive'}
                      zIndex={55}
                      onClick={() =>
                        setActiveInfo({
                          id: `lt-arr-${step.id}`,
                          position: step.arrivalStopLocation!,
                          title: step.arrivalStop || 'Destination Stop',
                          subtitle: `${step.vehicleName || 'Bus'} ${step.lineShortName || step.lineName || ''}${step.arrivalTimeLabel ? ` · ${step.arrivalTimeLabel}` : ''}`,
                          roleLabel: 'Arrive (Live Google Transit)',
                        })
                      }
                    >
                      <Pin background="#0F172A" borderColor="#020617" glyphColor="#FFFFFF" />
                    </AdvancedMarker>
                  );
                }
                return pins;
              })}

          {/* Exact Google-resolved village pins for first-/last-mile connectors */}
          {fromResolution?.exactLocation &&
            fromResolution.distanceKm &&
            fromResolution.distanceKm > 0.4 && (
              <AdvancedMarker
                position={{
                  lat: fromResolution.exactLocation.lat,
                  lng: fromResolution.exactLocation.lng,
                }}
                title={fromResolution.exactLocation.label}
                onClick={() =>
                  setActiveInfo({
                    id: 'exact-from',
                    position: {
                      lat: fromResolution.exactLocation!.lat,
                      lng: fromResolution.exactLocation!.lng,
                    },
                    title: fromResolution.exactLocation!.label,
                    subtitle: `Exact village location · ~${fromResolution.distanceKm} km to ${fromResolution.stop.name}`,
                    roleLabel: 'First-mile connector origin',
                  })
                }
              >
                <div className="w-6 h-6 rounded-full bg-white border-2 border-teal-700 shadow flex items-center justify-center">
                  <Navigation className="w-3 h-3 text-teal-700" aria-hidden="true" />
                </div>
              </AdvancedMarker>
            )}

          {toResolution?.exactLocation &&
            toResolution.distanceKm &&
            toResolution.distanceKm > 0.4 && (
              <AdvancedMarker
                position={{
                  lat: toResolution.exactLocation.lat,
                  lng: toResolution.exactLocation.lng,
                }}
                title={toResolution.exactLocation.label}
                onClick={() =>
                  setActiveInfo({
                    id: 'exact-to',
                    position: {
                      lat: toResolution.exactLocation!.lat,
                      lng: toResolution.exactLocation!.lng,
                    },
                    title: toResolution.exactLocation!.label,
                    subtitle: `Exact village location · ~${toResolution.distanceKm} km from ${toResolution.stop.name}`,
                    roleLabel: 'Last-mile connector destination',
                  })
                }
              >
                <div className="w-6 h-6 rounded-full bg-white border-2 border-slate-900 shadow flex items-center justify-center">
                  <Navigation className="w-3 h-3 text-slate-900" aria-hidden="true" />
                </div>
              </AdvancedMarker>
            )}

          {/* Bus Stop Markers */}
          {markers.map(({ id, stop, kind, roleLabel }) => {
            const position = { lat: stop.lat, lng: stop.lng };
            const openStopInfo = () =>
              setActiveInfo({
                id,
                position,
                title: stop.name,
                subtitle: `${stop.district} · ${stop.region}`,
                note: stop.note,
                stopId: stop.id,
                roleLabel,
              });

            if (kind === 'origin') {
              return (
                <AdvancedMarker
                  key={id}
                  position={position}
                  title={stop.name}
                  zIndex={50}
                  onClick={openStopInfo}
                >
                  <Pin background="#0F766E" borderColor="#115E59" glyphColor="#FFFFFF" />
                </AdvancedMarker>
              );
            }
            if (kind === 'destination') {
              return (
                <AdvancedMarker
                  key={id}
                  position={position}
                  title={stop.name}
                  zIndex={50}
                  onClick={openStopInfo}
                >
                  <Pin background="#0F172A" borderColor="#020617" glyphColor="#FFFFFF" />
                </AdvancedMarker>
              );
            }
            if (kind === 'transfer') {
              return (
                <AdvancedMarker
                  key={id}
                  position={position}
                  title={stop.name}
                  zIndex={45}
                  onClick={openStopInfo}
                >
                  <Pin background="#D97706" borderColor="#B45309" glyphColor="#FFFFFF" />
                </AdvancedMarker>
              );
            }
            if (kind === 'hub') {
              return (
                <AdvancedMarker
                  key={id}
                  position={position}
                  title={stop.name}
                  zIndex={20}
                  onClick={openStopInfo}
                >
                  <div className="w-3.5 h-3.5 rounded-full bg-white border-2 border-slate-700 shadow-sm hover:scale-125 transition-transform" />
                </AdvancedMarker>
              );
            }

            return (
              <AdvancedMarker
                key={id}
                position={position}
                title={stop.name}
                zIndex={30}
                onClick={openStopInfo}
              >
                <div className="w-2.5 h-2.5 rounded-full bg-white border-2 border-teal-700 shadow-sm hover:scale-125 transition-transform" />
              </AdvancedMarker>
            );
          })}

          {/* Simulated Live GPS Active Bus Markers */}
          {simulatedLiveBusMarkers.map((bus) => {
            const bgClass =
              bus.statusKind === 'on_time'
                ? 'bg-emerald-600 border-white'
                : bus.statusKind === 'slight_delay'
                  ? 'bg-amber-600 border-white'
                  : 'bg-rose-600 border-white';
            const pingClass =
              bus.statusKind === 'on_time'
                ? 'bg-emerald-500'
                : bus.statusKind === 'slight_delay'
                  ? 'bg-amber-500'
                  : 'bg-rose-500';
            return (
              <AdvancedMarker
                key={bus.id}
                position={bus.position}
                title={`Bus ${bus.routeNumber} (Simulated GPS · ${bus.badgeText})`}
                zIndex={60}
                onClick={() =>
                  setActiveInfo({
                    id: bus.id,
                    position: bus.position,
                    title: `Bus ${bus.routeNumber} · ${bus.badgeText}`,
                    subtitle: bus.nextStopName && bus.adjustedEtaMins !== null
                      ? `Next: ${bus.nextStopName} in ${formatDuration(bus.adjustedEtaMins)}${bus.lastPingSecs !== null ? ` · Ping ${bus.lastPingSecs}s ago` : ''}`
                      : bus.statusLabel,
                    roleLabel: 'Simulated live GPS (demo)',
                  })
                }
              >
                <div className="relative flex items-center justify-center">
                  <span
                    className={`animate-ping absolute inline-flex h-8 w-8 rounded-full opacity-50 ${pingClass}`}
                    aria-hidden="true"
                  />
                  <div
                    className={`relative px-2 py-1 rounded-full border-2 shadow-md text-white text-[11px] font-mono font-bold inline-flex items-center gap-1 whitespace-nowrap ${bgClass}`}
                  >
                    <Bus className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>{bus.routeNumber}</span>
                  </div>
                </div>
              </AdvancedMarker>
            );
          })}

          {activeInfo && (
            <InfoWindow
              position={activeInfo.position}
              onCloseClick={() => setActiveInfo(null)}
              pixelOffset={[0, -14]}
            >
              <div className="min-w-[190px] max-w-[260px] text-slate-900 space-y-1.5 p-0.5">
                {activeInfo.roleLabel && (
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-teal-800">
                    {activeInfo.roleLabel}
                  </div>
                )}
                <div className="text-sm font-bold leading-snug">
                  {activeInfo.title}
                </div>
                <div className="text-xs text-slate-600">
                  {activeInfo.subtitle}
                </div>
                {activeInfo.stopId && stopRoutesLookup[activeInfo.stopId] && (
                  <div className="text-[11px] text-slate-500">
                    Routes:{' '}
                    <span className="font-mono font-medium text-slate-700">
                      {stopRoutesLookup[activeInfo.stopId].slice(0, 6).join(', ')}
                    </span>
                  </div>
                )}
                {activeInfo.note && (
                  <div className="text-[11px] text-amber-800 leading-snug">
                    {activeInfo.note}
                  </div>
                )}
                {activeInfo.stopId && (onSetAsFrom || onSetAsTo) && (
                  <div className="pt-1 flex items-center gap-2">
                    {onSetAsFrom && activeInfo.stopId !== sourceId && (
                      <button
                        type="button"
                        onClick={() => {
                          onSetAsFrom(activeInfo.stopId!);
                          setActiveInfo(null);
                        }}
                        className="px-2 py-1 text-[11px] font-semibold bg-teal-700 text-white rounded hover:bg-teal-800 cursor-pointer"
                      >
                        Set as From
                      </button>
                    )}
                    {onSetAsTo && activeInfo.stopId !== destinationId && (
                      <button
                        type="button"
                        onClick={() => {
                          onSetAsTo(activeInfo.stopId!);
                          setActiveInfo(null);
                        }}
                        className="px-2 py-1 text-[11px] font-semibold bg-slate-900 text-white rounded hover:bg-slate-800 cursor-pointer"
                      >
                        Set as To
                      </button>
                    )}
                  </div>
                )}
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
        {selectedLiveTransit ? (
          <>
            {selectedLiveTransit.steps
              .filter((s) => s.mode === 'TRANSIT')
              .map((step) => (
                <span
                  key={`${step.id}-legend`}
                  className="inline-flex items-center gap-1.5"
                >
                  <span
                    className="w-4 h-1 rounded-full shrink-0"
                    style={{ backgroundColor: step.color || '#0284C7' }}
                    aria-hidden="true"
                  />
                  <span className="font-mono font-semibold text-slate-900">
                    {step.lineShortName || step.lineName || step.vehicleName || 'Bus'}
                  </span>
                  {step.departureStop && step.arrivalStop && (
                    <span className="text-slate-500 truncate max-w-[200px]">
                      {step.departureStop} → {step.arrivalStop}
                    </span>
                  )}
                </span>
              ))}
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 border-t-2 border-dashed border-slate-500" aria-hidden="true" />
              <span>Walk connector</span>
            </span>
          </>
        ) : selectedJourney ? (
          selectedJourney.legs.map((leg, idx) => (
            <span
              key={`${leg.trip.tripId}-legend-${idx}`}
              className="inline-flex items-center gap-1.5"
            >
              <span
                className="w-4 h-1 rounded-full shrink-0"
                style={{ backgroundColor: LEG_COLORS[idx % LEG_COLORS.length] }}
                aria-hidden="true"
              />
              <span className="font-mono font-semibold text-slate-900">
                {leg.trip.routeNumber}
              </span>
              <span className="text-slate-500 truncate max-w-[200px]">
                {routesMeta[leg.trip.routeNumber]?.name ??
                  `${getStopName(leg.boardStopId, stopMap)} → ${getStopName(leg.alightStopId, stopMap)}`}
              </span>
            </span>
          ))
        ) : (
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-white border-2 border-slate-700" aria-hidden="true" />
            <span>Major Telangana bus interchange hub</span>
          </span>
        )}
        {selectedJourney && selectedJourney.transferPoints.length > 0 && (
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-600" aria-hidden="true" />
            <span>Transfer hub</span>
          </span>
        )}
        {connectors.length > 0 && (
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 border-t-2 border-dashed border-teal-700" aria-hidden="true" />
            <span>First-/last-mile to nearest bus stop</span>
          </span>
        )}
        {simulatedLiveBusMarkers.length > 0 && (
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" aria-hidden="true" />
            <span>Active bus (simulated GPS)</span>
          </span>
        )}
      </div>
    </div>
  );
};

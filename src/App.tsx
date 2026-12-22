import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeftRight,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  ExternalLink,
  Info,
  Loader2,
  MapPin,
  Radio,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  GoogleRouteMap,
  RoadRouteMetrics,
} from './components/GoogleRouteMap';
import { GoogleTransitResults } from './components/GoogleTransitResults';
import { JourneyCard } from './components/JourneyCard';
import { MapErrorBoundary } from './components/MapErrorBoundary';
import { NetworkMap } from './components/NetworkMap';
import { RouteDirectory } from './components/RouteDirectory';
import { StopSelect } from './components/StopSelect';
import {
  BUILTIN_DATASET,
  SERVICE_TYPE_INFO,
  SERVICE_TYPE_ORDER,
  ServiceType,
  StopNode,
} from './data/tgsrtcRoutes';
import {
  ResolvedAddress,
  findNearestStop,
  findSameNameAlternates,
  haversineKm,
  resolveAddressToStop,
} from './utils/addressResolver';
import { LiveTransitOption } from './utils/googleTransit';
import {
  GMP_QUOTA_EVENT,
  GMP_QUOTA_HELP_URL,
  formatRoadDistance,
  getGoogleMapsApiKey,
  isWithinTelangana,
} from './utils/googleMapsHelpers';
import {
  DEFAULT_TRANSIT_INDEX,
  JourneyOption,
  estimateTripPosition,
  exportJourneyToCsv,
  findJourneys,
  formatTime12h,
  getStopName,
  minutesToHHMM,
  toMinutes,
} from './utils/journeyFinder';

interface QuickPreset {
  label: string;
  from: string;
  to: string;
}

const QUICK_PRESETS: QuickPreset[] = [
  {
    label: 'Kondareddypally (Keshampet) → Shamshabad (532)',
    from: 'kondareddypally-keshampet',
    to: 'shamshabad',
  },
  {
    label: 'Vardhaman College → Shamshabad (251V)',
    from: 'vardhaman-college',
    to: 'shamshabad',
  },
  {
    label: 'Shamshabad → Zoo Park (252N)',
    from: 'shamshabad',
    to: 'nehru-zoological-park',
  },
  {
    label: 'Kondareddypally → Yadagirigutta',
    from: 'kondareddypally',
    to: 'yadagirigutta',
  },
  {
    label: 'Dilsukhnagar → Nalgonda',
    from: 'dilsukhnagar',
    to: 'nalgonda',
  },
  {
    label: 'Lingampally → LB Nagar (225L)',
    from: 'lingampally',
    to: 'lb-nagar',
  },
];

function getNowMinutes(): number {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

export default function App() {
  const mapsApiKey = useMemo(() => getGoogleMapsApiKey(), []);
  const dataset = BUILTIN_DATASET;
  const transitIndex = DEFAULT_TRANSIT_INDEX;

  // Quota-exceeded latch lives at the root so unmounted children never clear it
  const [quotaExceeded, setQuotaExceeded] = useState<boolean>(false);
  const [mapMode, setMapMode] = useState<'google' | 'schematic'>(
    mapsApiKey ? 'google' : 'schematic'
  );
  const [roadMetrics, setRoadMetrics] = useState<RoadRouteMetrics | null>(null);

  const [fromText, setFromText] = useState<string>('');
  const [toText, setToText] = useState<string>('');
  const [sourceId, setSourceId] = useState<string>('');
  const [destinationId, setDestinationId] = useState<string>('');

  const [isResolving, setIsResolving] = useState<boolean>(false);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [fromResolution, setFromResolution] =
    useState<ResolvedAddress | null>(null);
  const [toResolution, setToResolution] = useState<ResolvedAddress | null>(
    null
  );

  const [showAlternatives, setShowAlternatives] = useState<boolean>(false);
  const [serviceTypeFilter, setServiceTypeFilter] = useState<'all' | ServiceType>('all');
  const [selectedMapJourneyId, setSelectedMapJourneyId] = useState<
    string | null
  >(null);
  const [selectedLiveTransit, setSelectedLiveTransit] =
    useState<LiveTransitOption | null>(null);
  const [liveTransitHasDirect, setLiveTransitHasDirect] = useState(false);
  const [referenceMins, setReferenceMins] = useState<number>(() =>
    getNowMinutes()
  );
  const [previewTimeMins, setPreviewTimeMins] = useState<number | null>(null);
  const effectiveReferenceMins = previewTimeMins ?? referenceMins;

  const [recentPairs, setRecentPairs] = useState<
    { from: string; to: string }[]
  >(() => {
    try {
      const raw = localStorage.getItem('gamyam_recent_searches');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const onQuota = () => setQuotaExceeded(true);
    window.addEventListener(GMP_QUOTA_EVENT, onQuota);
    return () => window.removeEventListener(GMP_QUOTA_EVENT, onQuota);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setReferenceMins(getNowMinutes());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const mapsEnabled = Boolean(mapsApiKey) && !quotaExceeded;

  const fromExactPoint = useMemo<google.maps.LatLngLiteral | null>(() => {
    if (fromResolution?.exactLocation) {
      return {
        lat: fromResolution.exactLocation.lat,
        lng: fromResolution.exactLocation.lng,
      };
    }
    const stop = sourceId ? transitIndex.stopMap[sourceId] : null;
    return stop ? { lat: stop.lat, lng: stop.lng } : null;
  }, [fromResolution, sourceId, transitIndex.stopMap]);

  const toExactPoint = useMemo<google.maps.LatLngLiteral | null>(() => {
    if (toResolution?.exactLocation) {
      return {
        lat: toResolution.exactLocation.lat,
        lng: toResolution.exactLocation.lng,
      };
    }
    const stop = destinationId ? transitIndex.stopMap[destinationId] : null;
    return stop ? { lat: stop.lat, lng: stop.lng } : null;
  }, [toResolution, destinationId, transitIndex.stopMap]);

  const endpointDistanceKm = useMemo(() => {
    if (!fromExactPoint || !toExactPoint) return 0;
    return haversineKm(
      fromExactPoint.lat,
      fromExactPoint.lng,
      toExactPoint.lat,
      toExactPoint.lng
    );
  }, [fromExactPoint, toExactPoint]);

  const hasExactDistinctEndpoints = Boolean(
    fromExactPoint && toExactPoint && endpointDistanceKm >= 0.25
  );

  const hasActiveSearch = Boolean(
    sourceId && destinationId && sourceId !== destinationId
  );

  const hasAnyActiveJourneyQuery = hasActiveSearch || hasExactDistinctEndpoints;

  const searchResult = useMemo(() => {
    if (!hasActiveSearch) {
      return {
        sourceId: '',
        destinationId: '',
        priorityType: 'none' as const,
        directJourneys: [],
        connectingJourneys: [],
      };
    }
    return findJourneys(sourceId, destinationId, transitIndex, referenceMins);
  }, [hasActiveSearch, sourceId, destinationId, transitIndex, referenceMins]);

  const availableServiceTypes = useMemo(() => {
    const present = new Set<ServiceType>();
    [...searchResult.directJourneys, ...searchResult.connectingJourneys].forEach(
      (j) => {
        j.legs.forEach((leg) => present.add(leg.trip.serviceType));
      }
    );
    return SERVICE_TYPE_ORDER.filter((type) => present.has(type));
  }, [searchResult]);

  const effectiveServiceFilter: 'all' | ServiceType =
    serviceTypeFilter !== 'all' && availableServiceTypes.includes(serviceTypeFilter)
      ? serviceTypeFilter
      : 'all';

  const matchesServiceFilter = useCallback(
    (journey: JourneyOption) => {
      if (effectiveServiceFilter === 'all') return true;
      return journey.legs.some(
        (leg) => leg.trip.serviceType === effectiveServiceFilter
      );
    },
    [effectiveServiceFilter]
  );

  const filteredDirectJourneys = useMemo(
    () => searchResult.directJourneys.filter(matchesServiceFilter),
    [searchResult.directJourneys, matchesServiceFilter]
  );

  const filteredConnectingJourneys = useMemo(
    () => searchResult.connectingJourneys.filter(matchesServiceFilter),
    [searchResult.connectingJourneys, matchesServiceFilter]
  );

  const activeMapJourney: JourneyOption | null = useMemo(() => {
    const all = [
      ...filteredDirectJourneys,
      ...filteredConnectingJourneys,
    ];
    if (all.length === 0) return null;
    if (selectedMapJourneyId) {
      const match = all.find((j) => j.id === selectedMapJourneyId);
      if (match) return match;
    }
    return filteredDirectJourneys[0] ?? filteredConnectingJourneys[0];
  }, [filteredDirectJourneys, filteredConnectingJourneys, selectedMapJourneyId]);

  const activeBusCount = useMemo(() => {
    const list =
      searchResult.priorityType === 'direct'
        ? filteredDirectJourneys
        : filteredConnectingJourneys;
    return list.filter((journey) =>
      journey.legs.some(
        (leg) =>
          estimateTripPosition(
            leg.intermediateStops,
            effectiveReferenceMins,
            transitIndex.stopMap
          ).status === 'en_route'
      )
    ).length;
  }, [
    searchResult.priorityType,
    filteredDirectJourneys,
    filteredConnectingJourneys,
    effectiveReferenceMins,
    transitIndex.stopMap,
  ]);

  const handlePreviewActiveBus = useCallback(() => {
    const targetJourney =
      filteredDirectJourneys[0] ?? filteredConnectingJourneys[0];
    const firstLeg = targetJourney?.legs[0];
    if (!firstLeg) return;
    const startMins = toMinutes(firstLeg.boardTime);
    let endMins = toMinutes(firstLeg.alightTime);
    if (endMins < startMins) endMins += 1440;
    const midpoint = Math.round((startMins + endMins) / 2) % 1440;
    setPreviewTimeMins(midpoint);
    setSelectedMapJourneyId(targetJourney.id);
  }, [filteredDirectJourneys, filteredConnectingJourneys]);

  const activeRoadDistanceLabel =
    activeMapJourney &&
    roadMetrics &&
    roadMetrics.journeyId === activeMapJourney.id &&
    roadMetrics.distanceMeters > 0
      ? formatRoadDistance(roadMetrics.distanceMeters)
      : null;

  const recordSearch = (from: string, to: string) => {
    if (!from || !to || from === to) return;
    setRecentPairs((prev) => {
      const filtered = prev.filter(
        (item) => !(item.from === from && item.to === to)
      );
      const next = [{ from, to }, ...filtered].slice(0, 4);
      try {
        localStorage.setItem('gamyam_recent_searches', JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const applyStopPair = (
    from: string,
    to: string,
    fromRes: ResolvedAddress | null = null,
    toRes: ResolvedAddress | null = null
  ) => {
    const fromStop = transitIndex.stopMap[from];
    const toStop = transitIndex.stopMap[to];
    setSourceId(from);
    setDestinationId(to);
    if (fromStop) {
      setFromText(
        fromRes?.resolvedPlaceLabel && fromRes.distanceKm
          ? fromRes.query
          : fromStop.name
      );
    }
    if (toStop) {
      setToText(
        toRes?.resolvedPlaceLabel && toRes.distanceKm
          ? toRes.query
          : toStop.name
      );
    }
    setFromResolution(fromRes);
    setToResolution(toRes);
    setSearchError(null);
    setSelectedMapJourneyId(null);
    setSelectedLiveTransit(null);
    setShowAlternatives(false);
    setServiceTypeFilter('all');
    setRoadMetrics(null);
    setPreviewTimeMins(null);
    if (from && to && from !== to) {
      recordSearch(from, to);
    }
  };

  const handleSelectFromStop = (stop: StopNode) => {
    setSourceId(stop.id);
    setFromText(stop.name);
    setFromResolution(null);
    setSearchError(null);
    setSelectedMapJourneyId(null);
    setSelectedLiveTransit(null);
    setShowAlternatives(false);
    setRoadMetrics(null);
    if (destinationId && destinationId !== stop.id) {
      recordSearch(stop.id, destinationId);
    }
  };

  const handleSelectToStop = (stop: StopNode) => {
    setDestinationId(stop.id);
    setToText(stop.name);
    setToResolution(null);
    setSearchError(null);
    setSelectedMapJourneyId(null);
    setSelectedLiveTransit(null);
    setShowAlternatives(false);
    setRoadMetrics(null);
    if (sourceId && sourceId !== stop.id) {
      recordSearch(sourceId, stop.id);
    }
  };

  const handleSelectFromResolved = (resolved: ResolvedAddress) => {
    setSourceId(resolved.stop.id);
    setFromText(
      resolved.matchKind === 'exact_stop' ? resolved.stop.name : resolved.query
    );
    setFromResolution(resolved.exactLocation || resolved.matchKind !== 'exact_stop' ? resolved : null);
    setSearchError(null);
    setSelectedMapJourneyId(null);
    setSelectedLiveTransit(null);
    setShowAlternatives(false);
    setRoadMetrics(null);
    if (destinationId && destinationId !== resolved.stop.id) {
      recordSearch(resolved.stop.id, destinationId);
    }
  };

  const handleSelectToResolved = (resolved: ResolvedAddress) => {
    setDestinationId(resolved.stop.id);
    setToText(
      resolved.matchKind === 'exact_stop' ? resolved.stop.name : resolved.query
    );
    setToResolution(resolved.exactLocation || resolved.matchKind !== 'exact_stop' ? resolved : null);
    setSearchError(null);
    setSelectedMapJourneyId(null);
    setSelectedLiveTransit(null);
    setShowAlternatives(false);
    setRoadMetrics(null);
    if (sourceId && sourceId !== resolved.stop.id) {
      recordSearch(sourceId, resolved.stop.id);
    }
  };

  const handleFromTextChange = (text: string) => {
    setFromText(text);
    setSearchError(null);
    const currentStop = sourceId ? transitIndex.stopMap[sourceId] : null;
    if (
      !currentStop ||
      (text.trim() !== currentStop.name &&
        text.trim() !== fromResolution?.query)
    ) {
      setSourceId('');
      setFromResolution(null);
    }
  };

  const handleToTextChange = (text: string) => {
    setToText(text);
    setSearchError(null);
    const currentStop = destinationId
      ? transitIndex.stopMap[destinationId]
      : null;
    if (
      !currentStop ||
      (text.trim() !== currentStop.name && text.trim() !== toResolution?.query)
    ) {
      setDestinationId('');
      setToResolution(null);
    }
  };

  const handleUseCurrentLocation = useCallback(() => {
    setSearchError(null);
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setSearchError(
        'Location access is not supported by this browser. Please type your village or bus stop name.'
      );
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude: lat, longitude: lng } = position.coords;
        const nearest = findNearestStop(
          lat,
          lng,
          dataset.stops,
          destinationId || undefined
        );
        setIsLocating(false);

        if (!nearest) {
          setSearchError(
            'Could not match your current location to a nearby bus stop. Please type your village name.'
          );
          return;
        }

        const roundedDist = Math.round(nearest.distanceKm * 10) / 10;
        const insideTg = isWithinTelangana(lat, lng);

        if (!insideTg) {
          // Still populate nearest Telangana hub/stop with an honest explanation
          const resolved: ResolvedAddress = {
            stop: nearest.stop,
            query: `Current location (outside Telangana)`,
            matchKind: 'nearest_via_map',
            distanceKm: roundedDist,
            resolvedPlaceLabel: 'Your GPS location',
          };
          handleSelectFromResolved(resolved);
          setSearchError(
            `Your current GPS location is outside Telangana (~${roundedDist} km from ${nearest.stop.name}). Nearest Telangana stop selected — change it if needed.`
          );
          return;
        }

        const resolved: ResolvedAddress = {
          stop: nearest.stop,
          query: roundedDist <= 1.0 ? nearest.stop.name : 'My current location',
          matchKind: roundedDist <= 1.0 ? 'exact_stop' : 'nearest_via_map',
          distanceKm: roundedDist <= 1.0 ? undefined : roundedDist,
          resolvedPlaceLabel: 'My current location',
          exactLocation: {
            lat,
            lng,
            label: 'My current location',
            formattedAddress: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
          },
        };
        handleSelectFromResolved(resolved);
      },
      (error) => {
        setIsLocating(false);
        if (error.code === error.PERMISSION_DENIED) {
          setSearchError(
            'Location permission was denied. Allow location access in your browser settings or type your From address manually.'
          );
        } else if (error.code === error.TIMEOUT) {
          setSearchError(
            'Timed out while fetching your location. Please try again or type your From address manually.'
          );
        } else {
          setSearchError(
            'Could not determine your current location right now. Please type your From address manually.'
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  }, [dataset.stops, destinationId, handleSelectFromResolved]);

  const handleSearchSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSearchError(null);

    const trimmedFrom = fromText.trim();
    const trimmedTo = toText.trim();

    if (!trimmedFrom || !trimmedTo) {
      setSearchError(
        'Please enter both a From address and a To address to search available buses.'
      );
      return;
    }

    setIsResolving(true);
    try {
      let resolvedFromStop = sourceId
        ? transitIndex.stopMap[sourceId] ?? null
        : null;
      let nextFromRes: ResolvedAddress | null = fromResolution;

      if (!resolvedFromStop) {
        const res = await resolveAddressToStop(trimmedFrom, dataset.stops);
        if (!res) {
          setSearchError(
            mapsEnabled
              ? `Pick "${trimmedFrom}" from the Google Maps village suggestions dropdown, or enter your nearest mandal or town name.`
              : `Could not find a Telangana bus stop matching "${trimmedFrom}". Try adding your mandal or nearest town name.`
          );
          setIsResolving(false);
          return;
        }
        resolvedFromStop = res.stop;
        nextFromRes = res.matchKind === 'exact_stop' ? null : res;
      }

      let resolvedToStop = destinationId
        ? transitIndex.stopMap[destinationId] ?? null
        : null;
      let nextToRes: ResolvedAddress | null = toResolution;

      if (!resolvedToStop) {
        const res = await resolveAddressToStop(
          trimmedTo,
          dataset.stops,
          resolvedFromStop.id
        );
        if (!res) {
          setSearchError(
            mapsEnabled
              ? `Pick "${trimmedTo}" from the Google Maps village suggestions dropdown, or enter your nearest mandal or town name.`
              : `Could not find a Telangana bus stop matching "${trimmedTo}". Try adding your mandal or nearest town name.`
          );
          setIsResolving(false);
          return;
        }
        resolvedToStop = res.stop;
        nextToRes = res.matchKind === 'exact_stop' ? null : res;
      }

      const sameStop = resolvedFromStop.id === resolvedToStop.id;
      const fromPt = nextFromRes?.exactLocation ?? {
        lat: resolvedFromStop.lat,
        lng: resolvedFromStop.lng,
      };
      const toPt = nextToRes?.exactLocation ?? {
        lat: resolvedToStop.lat,
        lng: resolvedToStop.lng,
      };
      const distKm = haversineKm(fromPt.lat, fromPt.lng, toPt.lat, toPt.lng);

      if (sameStop && !(mapsEnabled && distKm >= 0.25)) {
        setSearchError(
          `From and To resolved to the same stop (${resolvedFromStop.name}). Please enter a different destination or pick an exact place from the Google Maps dropdown.`
        );
        setIsResolving(false);
        return;
      }

      applyStopPair(
        resolvedFromStop.id,
        resolvedToStop.id,
        nextFromRes,
        nextToRes
      );
    } finally {
      setIsResolving(false);
    }
  };

  const handleSwap = () => {
    const nextFromText = toText;
    const nextToText = fromText;
    const nextSourceId = destinationId;
    const nextDestId = sourceId;
    setFromText(nextFromText);
    setToText(nextToText);
    setSourceId(nextSourceId);
    setDestinationId(nextDestId);
    setFromResolution(toResolution);
    setToResolution(fromResolution);
    setSearchError(null);
    setSelectedMapJourneyId(null);
    setSelectedLiveTransit(null);
    setShowAlternatives(false);
    setRoadMetrics(null);
    if (nextSourceId && nextDestId && nextSourceId !== nextDestId) {
      recordSearch(nextSourceId, nextDestId);
    }
  };

  const handleDownloadCsv = () => {
    if (!hasActiveSearch) return;
    const csv = exportJourneyToCsv(
      searchResult,
      transitIndex.stopMap,
      dataset.routesMeta
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${sourceId}_to_${destinationId}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleRoadMetrics = useCallback((metrics: RoadRouteMetrics | null) => {
    setRoadMetrics(metrics);
  }, []);

  const sourceNote = sourceId ? transitIndex.stopMap[sourceId]?.note : undefined;
  const destNote = destinationId
    ? transitIndex.stopMap[destinationId]?.note
    : undefined;
  const sourceSameNameAlternates = useMemo(
    () =>
      sourceId
        ? findSameNameAlternates(transitIndex.stopMap[sourceId], dataset.stops)
        : [],
    [sourceId, transitIndex.stopMap, dataset.stops]
  );
  const destSameNameAlternates = useMemo(
    () =>
      destinationId
        ? findSameNameAlternates(
            transitIndex.stopMap[destinationId],
            dataset.stops
          )
        : [],
    [destinationId, transitIndex.stopMap, dataset.stops]
  );
  const showKondareddypallyAfzalgunjTip =
    sourceId === 'kondareddypally' && destinationId === 'afzalgunj';

  const handleLiveTransitOptionsChange = useCallback(
    (opts: LiveTransitOption[]) => {
      setLiveTransitHasDirect(opts.some((o) => o.isDirect));
    },
    []
  );

  const promoteLiveTransitToTop = Boolean(
    mapsEnabled &&
      hasExactDistinctEndpoints &&
      searchResult.priorityType !== 'direct' &&
      liveTransitHasDirect
  );

  const liveTransitPanelNode =
    mapsEnabled && hasExactDistinctEndpoints ? (
      <div
        className={
          promoteLiveTransitToTop
            ? 'order-1 mb-5'
            : hasActiveSearch
              ? 'order-3 mt-5'
              : 'order-2'
        }
      >
        <GoogleTransitResults
          origin={fromExactPoint}
          destination={toExactPoint}
          originLabel={
            fromResolution?.exactLocation?.label ||
            fromResolution?.query ||
            getStopName(sourceId, transitIndex.stopMap)
          }
          destinationLabel={
            toResolution?.exactLocation?.label ||
            toResolution?.query ||
            getStopName(destinationId, transitIndex.stopMap)
          }
          autoFetch={Boolean(
            !hasActiveSearch ||
              fromResolution?.exactLocation ||
              toResolution?.exactLocation ||
              searchResult.priorityType !== 'direct'
          )}
          promotedDirect={promoteLiveTransitToTop}
          selectedOptionId={selectedLiveTransit?.id ?? null}
          onSelectOptionForMap={(opt) => setSelectedLiveTransit(opt)}
          onOptionsChange={handleLiveTransitOptionsChange}
        />
      </div>
    ) : null;

  const schematicMapNode = (
    <NetworkMap
      dataset={dataset}
      stopMap={transitIndex.stopMap}
      routesMeta={dataset.routesMeta}
      selectedJourney={activeMapJourney}
      sourceId={sourceId}
      destinationId={destinationId}
      referenceMins={effectiveReferenceMins}
      onStopClick={(clickedStopId) => {
        const clickedStop = transitIndex.stopMap[clickedStopId];
        if (!clickedStop) return;
        if (!sourceId) {
          handleSelectFromStop(clickedStop);
        } else if (!destinationId && clickedStopId !== sourceId) {
          handleSelectToStop(clickedStop);
        } else if (clickedStopId !== destinationId) {
          applyStopPair(clickedStopId, destinationId);
        }
      }}
    />
  );

  const effectiveMapMode =
    mapMode === 'google' && mapsApiKey && !quotaExceeded
      ? 'google'
      : 'schematic';

  const appContent = (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Quota Exceeded Banner (sticky, compact amber) */}
      {quotaExceeded && (
        <div
          role="alert"
          className="sticky top-0 z-50 bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-950"
        >
          <div className="max-w-[1160px] mx-auto flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center">
            <AlertTriangle
              className="w-4 h-4 text-amber-700 shrink-0"
              aria-hidden="true"
            />
            <span>
              Google Maps Platform quota reached. If you are the app owner,
              visit the{' '}
              <a
                href={GMP_QUOTA_HELP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline text-amber-900 hover:text-amber-950 inline-flex items-center gap-0.5"
              >
                maps developer site
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>{' '}
              for instructions to update your account. Using the built-in
              Telangana timetable and schematic map instead.
            </span>
          </div>
        </div>
      )}

      {/* Top Bar Contract: 3 zones */}
      <header
        className={`bg-white border-b border-slate-200 sticky z-40 ${
          quotaExceeded ? 'top-[37px]' : 'top-0'
        }`}
      >
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
          >
            Gamyam Finder
          </a>

          <nav
            aria-label="Primary"
            className="hidden sm:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#search"
              className="hover:text-slate-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors"
            >
              Smart Bus Search
            </a>
            <a
              href="#results"
              className="hover:text-slate-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors"
            >
              Journey Options
            </a>
            <a
              href="#corridor-map"
              className="hover:text-slate-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors"
            >
              Route Map
            </a>
            <a
              href="#route-directory"
              className="hover:text-slate-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors"
            >
              Routes &amp; Bus Types
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleDownloadCsv}
              disabled={!hasActiveSearch}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                hasActiveSearch
                  ? 'text-white bg-teal-700 hover:bg-teal-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700/40'
                  : 'text-slate-400 bg-slate-100 border border-slate-200 cursor-not-allowed'
              }`}
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Smart Bus Search */}
        <section
          id="search"
          className="bg-white border-b border-slate-200 py-8 sm:py-10"
        >
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
            <div className="max-w-3xl">
              <p className="text-xs font-medium text-slate-500">
                Unofficial Telangana bus finder · Direct buses shown first ·{' '}
                {dataset.stops.length} timetable stops + Google Maps village
                search across all 33 districts
              </p>
              <h1 className="mt-2 text-2xl sm:text-4xl font-bold tracking-tight text-slate-950 [text-wrap:balance]">
                Enter your From and To villages or bus stops to find direct or
                connecting buses
              </h1>
            </div>

            <form
              onSubmit={handleSearchSubmit}
              className="mt-6 bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5"
            >
              <div className="flex flex-col md:flex-row items-stretch md:items-end gap-3">
                <StopSelect
                  id="from-stop"
                  label="From Village, Address, or Bus Stop"
                  placeholder="Enter any Telangana village, stop, or address"
                  value={sourceId}
                  textValue={fromText}
                  stops={dataset.stops}
                  excludeId={destinationId}
                  mapsEnabled={mapsEnabled}
                  matchedPlaceNote={
                    fromResolution?.distanceKm ? fromResolution.query : null
                  }
                  onTextChange={handleFromTextChange}
                  onSelectStop={handleSelectFromStop}
                  onSelectResolved={handleSelectFromResolved}
                  onSubmitEnter={() => void handleSearchSubmit()}
                  onUseCurrentLocation={handleUseCurrentLocation}
                  isLocating={isLocating}
                />

                <div className="flex justify-center md:pb-1">
                  <button
                    type="button"
                    onClick={handleSwap}
                    aria-label="Swap origin and destination"
                    className="h-11 w-11 md:h-12 md:w-12 rounded-lg bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 flex items-center justify-center text-slate-700 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700/30"
                  >
                    <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <StopSelect
                  id="to-stop"
                  label="To Village, Address, or Bus Stop"
                  placeholder="Enter any Telangana village, stop, or address"
                  value={destinationId}
                  textValue={toText}
                  stops={dataset.stops}
                  excludeId={sourceId}
                  mapsEnabled={mapsEnabled}
                  matchedPlaceNote={
                    toResolution?.distanceKm ? toResolution.query : null
                  }
                  onTextChange={handleToTextChange}
                  onSelectStop={handleSelectToStop}
                  onSelectResolved={handleSelectToResolved}
                  onSubmitEnter={() => void handleSearchSubmit()}
                />

                <button
                  type="submit"
                  disabled={isResolving}
                  className="h-12 px-5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-600 text-white text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/40"
                >
                  {isResolving ? (
                    <Loader2
                      className="w-4 h-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Search className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{isResolving ? 'Matching...' : 'Find Buses'}</span>
                </button>
              </div>

              {searchError && (
                <div
                  role="alert"
                  className="mt-3.5 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-900 flex items-start gap-2"
                >
                  <AlertCircle
                    className="w-4 h-4 text-red-600 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{searchError}</span>
                </div>
              )}

              <div className="mt-4 pt-3.5 border-t border-slate-200/80 flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-medium text-slate-500 mr-1">
                  Sample searches:
                </span>
                {QUICK_PRESETS.map((preset) => {
                  const isCurrent =
                    sourceId === preset.from && destinationId === preset.to;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => applyStopPair(preset.from, preset.to)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isCurrent
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              {recentPairs.length > 0 && (
                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>Recent:</span>
                  {recentPairs.map((pair) => (
                    <button
                      key={`${pair.from}-${pair.to}`}
                      type="button"
                      onClick={() => applyStopPair(pair.from, pair.to)}
                      className="text-slate-700 hover:text-teal-800 hover:underline cursor-pointer"
                    >
                      {getStopName(pair.from, transitIndex.stopMap).split(',')[0]}{' '}
                      → {getStopName(pair.to, transitIndex.stopMap).split(',')[0]}
                    </button>
                  ))}
                </div>
              )}
            </form>

            {((fromResolution &&
              (fromResolution.matchKind !== 'exact_stop' ||
                fromResolution.distanceKm !== undefined)) ||
              (toResolution &&
                (toResolution.matchKind !== 'exact_stop' ||
                  toResolution.distanceKm !== undefined)) ||
              sourceNote ||
              destNote ||
              sourceSameNameAlternates.length > 0 ||
              destSameNameAlternates.length > 0 ||
              showKondareddypallyAfzalgunjTip) && (
              <div className="mt-4 bg-amber-50/70 border border-amber-200 rounded-xl px-4 py-3 flex items-start gap-2.5 text-xs text-amber-950">
                <Info
                  className="w-4 h-4 text-amber-700 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  {fromResolution &&
                    (fromResolution.matchKind !== 'exact_stop' ||
                      fromResolution.distanceKm !== undefined) && (
                      <p>
                        <span className="font-semibold">From matched:</span>{' '}
                        "{fromResolution.query}" → nearest bus stop{' '}
                        <span className="font-semibold">
                          {fromResolution.stop.name}
                        </span>
                        {fromResolution.distanceKm !== undefined
                          ? ` (~${fromResolution.distanceKm} km away · dashed first-mile leg on map)`
                          : ` (${fromResolution.stop.district})`}
                      </p>
                    )}
                  {toResolution &&
                    (toResolution.matchKind !== 'exact_stop' ||
                      toResolution.distanceKm !== undefined) && (
                      <p>
                        <span className="font-semibold">To matched:</span>{' '}
                        "{toResolution.query}" → nearest bus stop{' '}
                        <span className="font-semibold">
                          {toResolution.stop.name}
                        </span>
                        {toResolution.distanceKm !== undefined
                          ? ` (~${toResolution.distanceKm} km away · dashed last-mile leg on map)`
                          : ` (${toResolution.stop.district})`}
                      </p>
                    )}
                  {sourceSameNameAlternates.length > 0 && (
                    <p>
                      <span className="font-semibold">Same-name From stop:</span>{' '}
                      Did you mean{' '}
                      {sourceSameNameAlternates.map((alt, i) => (
                        <React.Fragment key={alt.id}>
                          {i > 0 && ' or '}
                          <button
                            type="button"
                            onClick={() =>
                              destinationId && destinationId !== alt.id
                                ? applyStopPair(alt.id, destinationId)
                                : handleSelectFromStop(alt)
                            }
                            className="font-semibold underline text-teal-900 cursor-pointer"
                          >
                            {alt.name} ({alt.district})
                          </button>
                        </React.Fragment>
                      ))}
                      ?
                    </p>
                  )}
                  {destSameNameAlternates.length > 0 && (
                    <p>
                      <span className="font-semibold">Same-name To stop:</span>{' '}
                      Did you mean{' '}
                      {destSameNameAlternates.map((alt, i) => (
                        <React.Fragment key={alt.id}>
                          {i > 0 && ' or '}
                          <button
                            type="button"
                            onClick={() =>
                              sourceId && sourceId !== alt.id
                                ? applyStopPair(sourceId, alt.id)
                                : handleSelectToStop(alt)
                            }
                            className="font-semibold underline text-teal-900 cursor-pointer"
                          >
                            {alt.name} ({alt.district})
                          </button>
                        </React.Fragment>
                      ))}
                      ?
                    </p>
                  )}
                  {sourceNote && (
                    <p>
                      <span className="font-semibold">
                        {getStopName(sourceId, transitIndex.stopMap)}:
                      </span>{' '}
                      {sourceNote}
                    </p>
                  )}
                  {destNote && (
                    <p>
                      <span className="font-semibold">
                        {getStopName(destinationId, transitIndex.stopMap)}:
                      </span>{' '}
                      {destNote}
                    </p>
                  )}
                  {showKondareddypallyAfzalgunjTip && (
                    <p>
                      <span className="font-semibold">Route tip:</span> If you
                      are boarding near Maheshwaram instead of Vangoor, select{' '}
                      <button
                        type="button"
                        onClick={() =>
                          applyStopPair(
                            'kondareddypally-twd-afzalgunj',
                            'afzalgunj'
                          )
                        }
                        className="font-semibold underline text-teal-900 cursor-pointer"
                      >
                        Kondareddypally Twd Afzalgunj
                      </button>{' '}
                      for direct Bus 532 (10:15 AM).
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Priority Results + Interactive Google Map */}
        <section id="results" className="py-8">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6 space-y-8">
            <div className="flex flex-col">
              <div className="order-2">
                {!hasAnyActiveJourneyQuery && (
                <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10">
                  <div className="max-w-2xl">
                    <div className="inline-flex items-center gap-2 text-xs font-medium text-teal-800">
                      <MapPin className="w-4 h-4" aria-hidden="true" />
                      <span>
                        Ready to search all 33 Telangana districts via Google
                        Maps &amp; TGSRTC sample routes
                      </span>
                    </div>
                    <h2 className="mt-2 text-xl font-bold text-slate-950">
                      Enter your From and To villages above
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      Type any Telangana village, hamlet, mandal, or street
                      address (for example{' '}
                      <span className="font-medium text-slate-800">
                        Kondareddypally
                      </span>
                      ,{' '}
                      <span className="font-medium text-slate-800">
                        Kolanupaka
                      </span>
                      ,{' '}
                      <span className="font-medium text-slate-800">
                        Basar
                      </span>
                      , or any local village via Google Maps autocomplete).
                      Direct buses are always prioritized first; when none exist,
                      connecting buses with transfer stops, wait times, and real
                      road routing are shown automatically.
                    </p>
                  </div>
                </div>
              )}

              {hasActiveSearch && searchResult.priorityType === 'direct' && (
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-teal-800">
                        Priority 1 · Direct buses available
                      </p>
                      <h2 className="mt-0.5 text-xl font-bold text-slate-950">
                        Direct Buses:{' '}
                        {getStopName(sourceId, transitIndex.stopMap)} →{' '}
                        {getStopName(destinationId, transitIndex.stopMap)}
                      </h2>
                      <p className="mt-1 text-sm text-slate-600">
                        {filteredDirectJourneys.length} direct{' '}
                        {filteredDirectJourneys.length === 1
                          ? 'bus found'
                          : 'buses found'}
                        {effectiveServiceFilter !== 'all'
                          ? ` matching ${effectiveServiceFilter}`
                          : ''}
                        . Direct services are shown first with no transfers
                        needed.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs shrink-0">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border font-medium whitespace-nowrap ${
                          activeBusCount > 0
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                            : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        {activeBusCount > 0 ? (
                          <>
                            <span className="relative flex h-2 w-2" aria-hidden="true">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                            </span>
                            <Radio className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                            <span>
                              {activeBusCount} active (sim. GPS)
                            </span>
                          </>
                        ) : (
                          <>
                            <Clock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                            <span>
                              GPS standby · {formatTime12h(minutesToHHMM(effectiveReferenceMins))}
                            </span>
                          </>
                        )}
                      </span>

                      {previewTimeMins !== null ? (
                        <button
                          type="button"
                          onClick={() => setPreviewTimeMins(null)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium cursor-pointer whitespace-nowrap"
                        >
                          <RotateCcw className="w-3 h-3" aria-hidden="true" />
                          <span>
                            Demo {formatTime12h(minutesToHHMM(previewTimeMins))} · Reset
                          </span>
                        </button>
                      ) : activeBusCount === 0 && filteredDirectJourneys.length > 0 ? (
                        <button
                          type="button"
                          onClick={handlePreviewActiveBus}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-teal-200 bg-teal-50/70 hover:bg-teal-50 text-teal-900 font-medium cursor-pointer whitespace-nowrap"
                        >
                          <Radio className="w-3 h-3 text-teal-700" aria-hidden="true" />
                          <span>Preview active bus</span>
                        </button>
                      ) : null}
                    </div>
                  </div>

                  {availableServiceTypes.length > 1 && (
                    <div
                      role="group"
                      aria-label="Filter direct buses by service type"
                      className="flex flex-wrap items-center gap-1.5"
                    >
                      <button
                        type="button"
                        onClick={() => setServiceTypeFilter('all')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          effectiveServiceFilter === 'all'
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        All bus types
                      </button>
                      {availableServiceTypes.map((type) => {
                        const isActive = effectiveServiceFilter === type;
                        return (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setServiceTypeFilter(type)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                              isActive
                                ? 'text-white border-transparent'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                            }`}
                            style={
                              isActive
                                ? {
                                    backgroundColor:
                                      SERVICE_TYPE_INFO[type].accentColor,
                                  }
                                : undefined
                            }
                          >
                            {type}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {filteredDirectJourneys.length > 0 ? (
                    <div className="space-y-4">
                      {filteredDirectJourneys.map((journey, idx) => (
                        <JourneyCard
                          key={journey.id}
                          journey={journey}
                          rankIndex={idx}
                          isRecommended={idx === 0}
                          isSelectedOnMap={
                            !selectedLiveTransit && activeMapJourney?.id === journey.id
                          }
                          onSelectForMap={(j) => {
                            setSelectedLiveTransit(null);
                            setSelectedMapJourneyId(j.id);
                          }}
                          referenceMins={effectiveReferenceMins}
                          stopMap={transitIndex.stopMap}
                          routesMeta={dataset.routesMeta}
                          roadDistanceLabel={
                            activeMapJourney?.id === journey.id
                              ? activeRoadDistanceLabel
                              : null
                          }
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 text-sm text-slate-600">
                      No direct <span className="font-medium text-slate-900">{effectiveServiceFilter}</span> buses for this pair — check connecting options below or switch to{' '}
                      <button
                        type="button"
                        onClick={() => setServiceTypeFilter('all')}
                        className="font-semibold underline text-teal-800 cursor-pointer"
                      >
                        All bus types
                      </button>
                      .
                    </div>
                  )}

                  {filteredConnectingJourneys.length > 0 && (
                    <div className="pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        onClick={() => setShowAlternatives((prev) => !prev)}
                        aria-expanded={showAlternatives}
                        className="w-full py-3 px-4 bg-white border border-slate-200 hover:border-slate-300 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                      >
                        <div>
                          <div className="text-sm font-semibold text-slate-900">
                            Alternative connecting buses (
                            {filteredConnectingJourneys.length})
                          </div>
                          <div className="text-xs text-slate-500">
                            Optional transfer routes tucked separately because
                            direct buses already serve this trip.
                          </div>
                        </div>
                        {showAlternatives ? (
                          <ChevronUp
                            className="w-4 h-4 text-slate-500 shrink-0"
                            aria-hidden="true"
                          />
                        ) : (
                          <ChevronDown
                            className="w-4 h-4 text-slate-500 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </button>

                      {showAlternatives && (
                        <div className="mt-4 space-y-4">
                          {filteredConnectingJourneys.map(
                            (journey, idx) => (
                              <JourneyCard
                                key={journey.id}
                                journey={journey}
                                rankIndex={idx}
                                isSelectedOnMap={
                                  !selectedLiveTransit && activeMapJourney?.id === journey.id
                                }
                                onSelectForMap={(j) => {
                                  setSelectedLiveTransit(null);
                                  setSelectedMapJourneyId(j.id);
                                }}
                                referenceMins={effectiveReferenceMins}
                                stopMap={transitIndex.stopMap}
                                routesMeta={dataset.routesMeta}
                                roadDistanceLabel={
                                  activeMapJourney?.id === journey.id
                                    ? activeRoadDistanceLabel
                                    : null
                                }
                              />
                            )
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {hasActiveSearch && searchResult.priorityType === 'connecting' && (
                <div className="space-y-5">
                  <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-amber-800">
                        Priority 1 check · No direct bus available · Showing
                        Priority 2 connecting buses
                      </p>
                      <h2 className="mt-0.5 text-xl font-bold text-slate-950">
                        Connecting Buses:{' '}
                        {getStopName(sourceId, transitIndex.stopMap)} →{' '}
                        {getStopName(destinationId, transitIndex.stopMap)}
                      </h2>
                      <p className="mt-1 text-sm text-slate-600">
                        Showing {filteredConnectingJourneys.length} connecting{' '}
                        {filteredConnectingJourneys.length === 1
                          ? 'option'
                          : 'options'}{' '}
                        with where to change, wait time, and every intermediate
                        stop.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs shrink-0">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border font-medium whitespace-nowrap ${
                          activeBusCount > 0
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                            : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        {activeBusCount > 0 ? (
                          <>
                            <span className="relative flex h-2 w-2" aria-hidden="true">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                            </span>
                            <Radio className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                            <span>
                              {activeBusCount} active (sim. GPS)
                            </span>
                          </>
                        ) : (
                          <>
                            <Clock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                            <span>
                              GPS standby · {formatTime12h(minutesToHHMM(effectiveReferenceMins))}
                            </span>
                          </>
                        )}
                      </span>

                      {previewTimeMins !== null ? (
                        <button
                          type="button"
                          onClick={() => setPreviewTimeMins(null)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium cursor-pointer whitespace-nowrap"
                        >
                          <RotateCcw className="w-3 h-3" aria-hidden="true" />
                          <span>
                            Demo {formatTime12h(minutesToHHMM(previewTimeMins))} · Reset
                          </span>
                        </button>
                      ) : activeBusCount === 0 && filteredConnectingJourneys.length > 0 ? (
                        <button
                          type="button"
                          onClick={handlePreviewActiveBus}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-teal-200 bg-teal-50/70 hover:bg-teal-50 text-teal-900 font-medium cursor-pointer whitespace-nowrap"
                        >
                          <Radio className="w-3 h-3 text-teal-700" aria-hidden="true" />
                          <span>Preview active bus</span>
                        </button>
                      ) : null}
                    </div>
                  </div>

                  {availableServiceTypes.length > 1 && (
                    <div
                      role="group"
                      aria-label="Filter connecting buses by service type"
                      className="flex flex-wrap items-center gap-1.5"
                    >
                      <button
                        type="button"
                        onClick={() => setServiceTypeFilter('all')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          effectiveServiceFilter === 'all'
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        All bus types
                      </button>
                      {availableServiceTypes.map((type) => {
                        const isActive = effectiveServiceFilter === type;
                        return (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setServiceTypeFilter(type)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                              isActive
                                ? 'text-white border-transparent'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                            }`}
                            style={
                              isActive
                                ? {
                                    backgroundColor:
                                      SERVICE_TYPE_INFO[type].accentColor,
                                  }
                                : undefined
                            }
                          >
                            {type}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="space-y-4">
                    {filteredConnectingJourneys.map((journey, idx) => (
                      <JourneyCard
                        key={journey.id}
                        journey={journey}
                        rankIndex={idx}
                        isRecommended={idx === 0}
                        isSelectedOnMap={
                          !selectedLiveTransit && activeMapJourney?.id === journey.id
                        }
                        onSelectForMap={(j) => {
                          setSelectedLiveTransit(null);
                          setSelectedMapJourneyId(j.id);
                        }}
                        referenceMins={effectiveReferenceMins}
                        stopMap={transitIndex.stopMap}
                        routesMeta={dataset.routesMeta}
                        roadDistanceLabel={
                          activeMapJourney?.id === journey.id
                            ? activeRoadDistanceLabel
                            : null
                        }
                      />
                    ))}
                  </div>
                </div>
              )}

              {hasActiveSearch && searchResult.priorityType === 'none' && (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
                  <h2 className="text-lg font-semibold text-slate-900">
                    No connecting schedule matched for that pair
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
                    Try swapping directions or selecting the nearest mandal
                    or district hub stop.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      applyStopPair('kondareddypally', 'yadagirigutta')
                    }
                    className="mt-4 px-4 py-2 text-xs font-semibold bg-teal-700 text-white rounded-lg hover:bg-teal-800 transition-colors cursor-pointer"
                  >
                    Try Kondareddypally → Yadagirigutta
                  </button>
                </div>
              )}
              </div>
              {liveTransitPanelNode}
            </div>

            {/* Map Panel with Google Maps / Schematic Fallback Toggle */}
            <div
              id="corridor-map"
              className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-950">
                    {effectiveMapMode === 'google'
                      ? 'Google Maps Highway & Bus Route'
                      : 'Telangana Schematic Corridor Map'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {effectiveMapMode === 'google'
                      ? 'Real road geometry for each leg, transfer hubs, and first-/last-mile village connectors'
                      : 'Offline schematic overview of all Telangana districts and corridor connections'}
                  </p>
                </div>

                {mapsApiKey && !quotaExceeded && (
                  <div
                    role="group"
                    aria-label="Map display mode"
                    className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-medium"
                  >
                    <button
                      type="button"
                      onClick={() => setMapMode('google')}
                      className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                        effectiveMapMode === 'google'
                          ? 'bg-white text-slate-950 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Google Map
                    </button>
                    <button
                      type="button"
                      onClick={() => setMapMode('schematic')}
                      className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                        effectiveMapMode === 'schematic'
                          ? 'bg-white text-slate-950 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Schematic Map
                    </button>
                  </div>
                )}
              </div>

              {effectiveMapMode === 'google' ? (
                <MapErrorBoundary fallback={schematicMapNode}>
                  <GoogleRouteMap
                    dataset={dataset}
                    stopMap={transitIndex.stopMap}
                    routesMeta={dataset.routesMeta}
                    selectedJourney={activeMapJourney}
                    selectedLiveTransit={selectedLiveTransit}
                    sourceId={sourceId}
                    destinationId={destinationId}
                    fromResolution={fromResolution}
                    toResolution={toResolution}
                    referenceMins={effectiveReferenceMins}
                    onSetAsFrom={(stopId) => {
                      const st = transitIndex.stopMap[stopId];
                      if (st) handleSelectFromStop(st);
                    }}
                    onSetAsTo={(stopId) => {
                      const st = transitIndex.stopMap[stopId];
                      if (st) handleSelectToStop(st);
                    }}
                    onRoadMetrics={handleRoadMetrics}
                  />
                </MapErrorBoundary>
              ) : (
                schematicMapNode
              )}
            </div>

            <RouteDirectory
              dataset={dataset}
              stopMap={transitIndex.stopMap}
              onSelectRouteEndpoints={(fromStopId, toStopId) => {
                applyStopPair(fromStopId, toStopId);
                const resultsEl = document.getElementById('results');
                resultsEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            />
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-slate-200 py-5">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Gamyam Smart Journey Finder (Unofficial) · Direct-Bus-First
            Telangana Bus Search
          </span>
          <span>
            Contains data provided by TGSRTC (community sample &amp; statewide
            sample schedules) · Maps &amp; road routing powered by Google Maps
            Platform
          </span>
        </div>
      </footer>
    </div>
  );

  if (mapsApiKey) {
    return (
      <APIProvider apiKey={mapsApiKey} language="en" region="IN">
        {appContent}
      </APIProvider>
    );
  }

  return appContent;
}

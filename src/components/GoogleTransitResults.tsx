import React, { useCallback, useEffect, useState } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import {
  AlertCircle,
  Bus,
  ChevronDown,
  ChevronUp,
  Footprints,
  Loader2,
  Map as MapIcon,
  RefreshCw,
  TrainFront,
} from 'lucide-react';
import {
  formatRoadDistance,
  formatRoadDuration,
  isQuotaError,
} from '../utils/googleMapsHelpers';
import {
  LiveTransitOption,
  fetchGoogleTransitRoutes,
  getCachedLiveTransit,
} from '../utils/googleTransit';

interface GoogleTransitResultsProps {
  origin: google.maps.LatLngLiteral | null;
  destination: google.maps.LatLngLiteral | null;
  originLabel: string;
  destinationLabel: string;
  autoFetch: boolean;
  promotedDirect?: boolean;
  selectedOptionId: string | null;
  onSelectOptionForMap: (option: LiveTransitOption | null) => void;
  onOptionsChange?: (options: LiveTransitOption[]) => void;
}

export const GoogleTransitResults: React.FC<GoogleTransitResultsProps> = ({
  origin,
  destination,
  originLabel,
  destinationLabel,
  autoFetch,
  promotedDirect = false,
  selectedOptionId,
  onSelectOptionForMap,
  onOptionsChange,
}) => {
  const routesLib = useMapsLibrary('routes');
  const [options, setOptions] = useState<LiveTransitOption[]>([]);
  const [hasFetched, setHasFetched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const pairKey =
    origin && destination
      ? `${origin.lat.toFixed(4)},${origin.lng.toFixed(4)}->${destination.lat.toFixed(4)},${destination.lng.toFixed(4)}`
      : '';

  const runLookup = useCallback(async () => {
    if (!routesLib || !origin || !destination) return;
    setIsLoading(true);
    setError(null);
    try {
      const results = await fetchGoogleTransitRoutes(
        routesLib,
        origin,
        destination,
        originLabel,
        destinationLabel
      );
      setOptions(results);
      onOptionsChange?.(results);
      setHasFetched(true);
      if (results.length > 0) {
        setExpandedId((prev) => prev ?? results[0].id);
      }
    } catch (err: unknown) {
      setHasFetched(true);
      setOptions([]);
      onOptionsChange?.([]);
      setError(
        isQuotaError(err)
          ? 'Google Maps transit lookup quota reached — use the built-in TGSRTC sample routes above.'
          : 'Could not load live Google Maps Transit options for this pair right now.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [routesLib, origin, destination, originLabel, destinationLabel, onOptionsChange]);

  // Reset state whenever the origin/destination coordinates change
  useEffect(() => {
    if (!origin || !destination) {
      setOptions([]);
      onOptionsChange?.([]);
      setHasFetched(false);
      setError(null);
      setExpandedId(null);
      return;
    }
    const cached = getCachedLiveTransit(origin, destination);
    if (cached) {
      setOptions(cached);
      onOptionsChange?.(cached);
      setHasFetched(true);
      setError(null);
      setExpandedId(cached[0]?.id ?? null);
      return;
    }
    setOptions([]);
    onOptionsChange?.([]);
    setHasFetched(false);
    setError(null);
    setExpandedId(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pairKey]);

  // Auto-fetch when exact Google Places/GPS locations are selected or sample schedule lacks a direct bus
  useEffect(() => {
    if (!autoFetch || !routesLib || !origin || !destination || hasFetched || isLoading) {
      return;
    }
    void runLookup();
  }, [autoFetch, routesLib, origin, destination, hasFetched, isLoading, runLookup]);

  if (!origin || !destination) return null;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p
            className={`text-xs font-medium ${
              promotedDirect ? 'text-teal-800' : 'text-sky-800'
            }`}
          >
            {promotedDirect
              ? 'Priority 1 · Direct bus found via Google Maps Transit'
              : 'Statewide coverage · Google Maps Transit'}
          </p>
          <h3 className="mt-0.5 text-base font-bold text-slate-950">
            Live public transit: {originLabel} → {destinationLabel}
          </h3>
          <p className="mt-0.5 text-xs text-slate-600">
            Checks real TGSRTC bus, Hyderabad Metro, and MMTS routes across all
            33 Telangana districts — including campuses, colonies, and villages
            not yet in the sample timetable.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void runLookup()}
          disabled={isLoading || !routesLib}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-sky-700 hover:bg-sky-800 disabled:bg-slate-300 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isLoading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
          ) : hasFetched ? (
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Bus className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>
            {isLoading
              ? 'Checking transit...'
              : hasFetched
                ? 'Refresh live transit'
                : 'Check Google Maps Transit'}
          </span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-950 flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {isLoading && options.length === 0 && (
        <div className="py-5 text-center text-xs text-slate-500 inline-flex w-full items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-sky-700" aria-hidden="true" />
          <span>Searching direct &amp; connecting transit routes across Telangana...</span>
        </div>
      )}

      {hasFetched && !isLoading && !error && options.length === 0 && (
        <div className="rounded-lg bg-slate-50 border border-slate-200 px-4 py-3 text-xs text-slate-600">
          Google Maps Transit did not return a published public bus schedule for
          this exact pair right now (common on rural village roads). Rely on the
          sample TGSRTC connecting routes or use the highway road route on the
          map below.
        </div>
      )}

      {options.length > 0 && (
        <div className="space-y-3">
          {options.map((opt, idx) => {
            const isExpanded = expandedId === opt.id;
            const isOnMap = selectedOptionId === opt.id;
            const transitSteps = opt.steps.filter((s) => s.mode === 'TRANSIT');

            return (
              <div
                key={opt.id}
                className={`rounded-xl border transition-colors ${
                  isOnMap
                    ? 'border-sky-600 bg-sky-50/25'
                    : idx === 0
                      ? 'border-teal-600/60 bg-white'
                      : 'border-slate-200 bg-white'
                }`}
              >
                <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                          opt.isDirect
                            ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                            : 'bg-amber-50 text-amber-900 border border-amber-200'
                        }`}
                      >
                        {opt.isDirect
                          ? 'Direct transit'
                          : `${opt.transferCount} ${opt.transferCount === 1 ? 'transfer' : 'transfers'}`}
                      </span>

                      {transitSteps.map((ts, tIdx) => {
                        const isRail = /metro|rail|train|subway/i.test(
                          ts.vehicleName ?? ''
                        );
                        return (
                          <React.Fragment key={ts.id}>
                            {tIdx > 0 && (
                              <span className="text-xs text-slate-400">→</span>
                            )}
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono text-xs font-bold"
                              style={{
                                backgroundColor: ts.color,
                                color: ts.textColor,
                              }}
                            >
                              {isRail ? (
                                <TrainFront className="w-3 h-3" aria-hidden="true" />
                              ) : (
                                <Bus className="w-3 h-3" aria-hidden="true" />
                              )}
                              <span>
                                {ts.lineShortName || ts.lineName || ts.vehicleName || 'Bus'}
                              </span>
                            </span>
                          </React.Fragment>
                        );
                      })}
                    </div>

                    <div className="text-sm font-semibold text-slate-950 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      {opt.departureTimeLabel && opt.arrivalTimeLabel ? (
                        <span className="tabular-nums">
                          {opt.departureTimeLabel} → {opt.arrivalTimeLabel}
                        </span>
                      ) : (
                        <span>{opt.primaryLineLabel}</span>
                      )}
                      {opt.durationMillis > 0 && (
                        <span className="text-slate-500 font-normal tabular-nums">
                          · {formatRoadDuration(opt.durationMillis)}
                        </span>
                      )}
                      {opt.distanceMeters > 0 && (
                        <span className="text-slate-500 font-normal tabular-nums">
                          · {formatRoadDistance(opt.distanceMeters)}
                        </span>
                      )}
                    </div>

                    {transitSteps[0]?.departureStop && (
                      <p className="text-xs text-slate-600 truncate">
                        Board at{' '}
                        <span className="font-medium text-slate-800">
                          {transitSteps[0].departureStop}
                        </span>
                        {transitSteps[transitSteps.length - 1]?.arrivalStop
                          ? ` → Get down at ${transitSteps[transitSteps.length - 1].arrivalStop}`
                          : ''}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectOptionForMap(isOnMap ? null : opt);
                        const mapEl = document.getElementById('corridor-map');
                        if (!isOnMap && mapEl) {
                          mapEl.scrollIntoView({
                            behavior: 'smooth',
                            block: 'nearest',
                          });
                        }
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                        isOnMap
                          ? 'bg-sky-700 text-white border-sky-700'
                          : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isOnMap ? 'Showing on map' : 'Show on map'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : opt.id)}
                      aria-expanded={isExpanded}
                      aria-label={isExpanded ? 'Hide transit steps' : 'Show transit steps'}
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 cursor-pointer"
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-4 pb-4 pt-2 border-t border-slate-100 space-y-2.5">
                    {opt.steps.map((step) => {
                      if (step.mode === 'TRANSIT') {
                        const isRail = /metro|rail|train|subway/i.test(
                          step.vehicleName ?? ''
                        );
                        return (
                          <div
                            key={step.id}
                            className="flex items-start gap-2.5 text-xs text-slate-700"
                          >
                            <span
                              className="w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5"
                              style={{
                                backgroundColor: step.color,
                                color: step.textColor,
                              }}
                            >
                              {isRail ? (
                                <TrainFront className="w-3 h-3" aria-hidden="true" />
                              ) : (
                                <Bus className="w-3 h-3" aria-hidden="true" />
                              )}
                            </span>
                            <div className="space-y-0.5 min-w-0">
                              <div className="font-semibold text-slate-900">
                                {step.vehicleName || 'Bus'}{' '}
                                {step.lineShortName || step.lineName || ''}
                                {step.headsign ? ` toward ${step.headsign}` : ''}
                                {step.agencyName ? (
                                  <span className="font-normal text-slate-500">
                                    {' '}
                                    · {step.agencyName}
                                  </span>
                                ) : null}
                              </div>
                              <div>
                                {step.departureStop || 'Origin'}
                                {step.departureTimeLabel
                                  ? ` (${step.departureTimeLabel})`
                                  : ''}{' '}
                                → {step.arrivalStop || 'Destination'}
                                {step.arrivalTimeLabel
                                  ? ` (${step.arrivalTimeLabel})`
                                  : ''}
                              </div>
                              <div className="text-slate-500 tabular-nums">
                                {step.stopCount > 0
                                  ? `${step.stopCount} ${step.stopCount === 1 ? 'stop' : 'stops'}`
                                  : ''}
                                {step.stopCount > 0 && step.durationMillis > 0
                                  ? ' · '
                                  : ''}
                                {step.durationMillis > 0
                                  ? formatRoadDuration(step.durationMillis)
                                  : ''}
                              </div>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={step.id}
                          className="flex items-start gap-2.5 text-xs text-slate-600"
                        >
                          <span className="w-5 h-5 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 mt-0.5">
                            <Footprints className="w-3 h-3" aria-hidden="true" />
                          </span>
                          <div>
                            <span className="font-medium text-slate-800">
                              {step.instructions || 'Walk'}
                            </span>
                            {(step.distanceMeters > 0 || step.durationMillis > 0) && (
                              <span className="text-slate-500 tabular-nums">
                                {' '}
                                ({step.distanceMeters > 0 ? formatRoadDistance(step.distanceMeters) : ''}
                                {step.distanceMeters > 0 && step.durationMillis > 0 ? ' · ' : ''}
                                {step.durationMillis > 0 ? formatRoadDuration(step.durationMillis) : ''})
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

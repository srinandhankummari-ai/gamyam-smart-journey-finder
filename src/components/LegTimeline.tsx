import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Navigation, Radio } from 'lucide-react';
import {
  RouteMeta,
  SERVICE_TYPE_INFO,
  StopNode,
} from '../data/tgsrtcRoutes';
import {
  JourneyLeg,
  estimateTripPosition,
  formatDuration,
  formatTime12h,
  getSimulatedLiveStatus,
  getStopName,
} from '../utils/journeyFinder';

interface LegTimelineProps {
  leg: JourneyLeg;
  legIndex: number;
  totalLegs: number;
  referenceMins: number;
  stopMap: Record<string, StopNode>;
  routesMeta: Record<string, RouteMeta>;
  defaultExpanded?: boolean;
}

export const LegTimeline: React.FC<LegTimelineProps> = ({
  leg,
  legIndex,
  totalLegs,
  referenceMins,
  stopMap,
  routesMeta,
  defaultExpanded = false,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [showFullTimeline, setShowFullTimeline] = useState(true);
  const routeMeta = routesMeta[leg.trip.routeNumber];
  const serviceInfo = SERVICE_TYPE_INFO[leg.trip.serviceType];
  const liveEstimate = estimateTripPosition(
    leg.intermediateStops,
    referenceMins,
    stopMap
  );
  const simLive = getSimulatedLiveStatus(leg, liveEstimate, referenceMins);
  const intermediateCount = Math.max(0, leg.intermediateStops.length - 2);

  const fullStops = leg.trip.stops;
  const boardIdx = Math.max(
    0,
    fullStops.findIndex(
      (s) => s.stopId === leg.boardStopId && s.time === leg.boardTime
    )
  );
  const alightIdxFound = fullStops.findIndex(
    (s, i) =>
      i > boardIdx && s.stopId === leg.alightStopId && s.time === leg.alightTime
  );
  const alightIdx =
    alightIdxFound >= 0
      ? alightIdxFound
      : Math.min(fullStops.length - 1, boardIdx + leg.intermediateStops.length - 1);

  const hasExtraStops = boardIdx > 0 || alightIdx < fullStops.length - 1;
  const displayedStops = showFullTimeline && hasExtraStops
    ? fullStops
    : leg.intermediateStops;

  const badgeToneClasses =
    simLive.statusKind === 'on_time'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : simLive.statusKind === 'slight_delay'
        ? 'bg-amber-50 text-amber-800 border-amber-200'
        : 'bg-rose-50 text-rose-800 border-rose-200';

  const dotToneClasses =
    simLive.statusKind === 'on_time'
      ? 'bg-emerald-500'
      : simLive.statusKind === 'slight_delay'
        ? 'bg-amber-500'
        : 'bg-rose-500';

  const sourceTag =
    routeMeta?.dataSource === 'community_gtfs_sample'
      ? 'Community GTFS sample'
      : 'Statewide sample timetable';

  return (
    <div className="py-4 first:pt-0 last:pb-0">
      {/* Header row: route number, direction, and times */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            {totalLegs > 1 && (
              <span className="text-xs font-medium text-slate-500">
                Bus {legIndex + 1} of {totalLegs}
              </span>
            )}
            <span
              className="font-mono text-base font-bold tabular-nums"
              style={{
                color:
                  routeMeta?.colorHex ??
                  serviceInfo?.accentColor ??
                  '#0F766E',
              }}
            >
              {leg.trip.routeNumber}
            </span>
            <span className="text-sm font-semibold text-slate-900 truncate">
              {routeMeta?.name ?? leg.trip.directionLabel}
            </span>
            {simLive.isActive ? (
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${badgeToneClasses}`}
                title="Simulated GPS tracking (demo estimate, not live TGSRTC telemetry)"
              >
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span
                    className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${dotToneClasses}`}
                  />
                  <span
                    className={`relative inline-flex rounded-full h-2 w-2 ${dotToneClasses}`}
                  />
                </span>
                <Radio className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Sim. GPS · {simLive.badgeText}</span>
              </span>
            ) : (
              <span
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border border-slate-200 bg-slate-50 text-slate-600 whitespace-nowrap"
                title="Simulated GPS activates automatically when this trip is en route"
              >
                <span
                  className={`inline-flex rounded-full h-1.5 w-1.5 ${
                    simLive.statusKind === 'upcoming'
                      ? 'bg-sky-500'
                      : 'bg-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span>
                  {simLive.statusKind === 'upcoming'
                    ? 'Sim. GPS standby · Scheduled'
                    : 'Trip completed'}
                </span>
              </span>
            )}
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
            <span
              className="font-semibold"
              style={{
                color: serviceInfo?.accentColor ?? '#0F766E',
              }}
            >
              {leg.trip.serviceType}
            </span>
            {serviceInfo?.isAc && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-slate-700">AC</span>
              </>
            )}
            {serviceInfo?.freeForWomenMahalakshmi && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-800">
                  Mahalakshmi eligible
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Bus {leg.trip.busCode}
            </span>
            <span aria-hidden="true">·</span>
            <span>{formatDuration(leg.durationMins)}</span>
            <span aria-hidden="true">·</span>
            <span>{sourceTag}</span>
          </div>
        </div>

        {/* Departure -> Arrival summary */}
        <div className="flex items-center gap-4 shrink-0 sm:text-right">
          <div>
            <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums whitespace-nowrap">
              {formatTime12h(leg.boardTime)}
            </div>
            <div className="text-xs text-slate-500 max-w-[150px] truncate">
              {getStopName(leg.boardStopId, stopMap)}
            </div>
          </div>

          <div className="text-xs text-slate-400 font-mono">→</div>

          <div>
            <div className="flex items-baseline gap-1.5 sm:justify-end">
              {simLive.isActive &&
              simLive.delayMins > 0 &&
              simLive.adjustedAlightTime ? (
                <>
                  <span className="font-mono text-xs text-slate-400 line-through tabular-nums whitespace-nowrap">
                    {formatTime12h(leg.alightTime)}
                  </span>
                  <span
                    className={`font-mono text-lg font-semibold tabular-nums whitespace-nowrap ${
                      simLive.statusKind === 'delayed'
                        ? 'text-rose-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {formatTime12h(simLive.adjustedAlightTime)}
                  </span>
                </>
              ) : (
                <span className="font-mono text-lg font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                  {formatTime12h(leg.alightTime)}
                </span>
              )}
            </div>
            <div className="text-xs text-slate-500 max-w-[150px] truncate">
              {getStopName(leg.alightStopId, stopMap)}
            </div>
          </div>
        </div>
      </div>

      {/* Full route summary strip visible immediately on every result card */}
      <div className="mt-3 rounded-lg bg-slate-50/90 border border-slate-200/80 px-3.5 py-2 text-xs leading-relaxed">
        <span className="font-semibold text-slate-700 mr-1.5">Full route:</span>
        {fullStops.map((stop, idx) => {
          const isBoard = idx === boardIdx;
          const isAlight = idx === alightIdx;
          const inSegment = idx >= boardIdx && idx <= alightIdx;
          const stopName = getStopName(stop.stopId, stopMap);
          return (
            <React.Fragment key={`${stop.stopId}-${idx}`}>
              {idx > 0 && (
                <span
                  className={
                    idx > boardIdx && idx <= alightIdx
                      ? 'text-teal-700 mx-1'
                      : 'text-slate-300 mx-1'
                  }
                  aria-hidden="true"
                >
                  →
                </span>
              )}
              <span
                className={
                  isBoard || isAlight
                    ? 'font-semibold text-teal-900 underline decoration-teal-600/60 underline-offset-2'
                    : inSegment
                      ? 'font-medium text-slate-800'
                      : 'text-slate-400'
                }
              >
                {stopName}
              </span>
            </React.Fragment>
          );
        })}
      </div>

      {/* Simulated GPS / Schedule-estimated bus tracking bar */}
      <div
        className={`mt-3 rounded-lg px-3.5 py-2.5 border ${
          simLive.isActive
            ? 'bg-teal-50/40 border-teal-200/80'
            : 'bg-slate-50 border-slate-200/80'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 font-medium text-slate-700 min-w-0">
            <Navigation
              className={`w-3.5 h-3.5 shrink-0 ${
                liveEstimate.status === 'en_route'
                  ? 'text-teal-700'
                  : liveEstimate.status === 'upcoming'
                    ? 'text-amber-700'
                    : 'text-slate-400'
              }`}
              aria-hidden="true"
            />
            <span className="truncate">
              {liveEstimate.status === 'en_route'
                ? 'Active bus (simulated GPS): '
                : liveEstimate.status === 'upcoming'
                  ? 'Scheduled: '
                  : 'Scheduled status: '}
              <span className="text-slate-900">{liveEstimate.statusLabel}</span>
            </span>
          </div>

          {liveEstimate.status === 'en_route' &&
            liveEstimate.nextStopId &&
            simLive.adjustedEtaNextStopMins !== null && (
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono text-xs text-teal-900 tabular-nums font-medium">
                  Next: {getStopName(liveEstimate.nextStopId, stopMap)} in{' '}
                  {formatDuration(simLive.adjustedEtaNextStopMins)}
                  {simLive.delayMins > 0 ? ` (+${simLive.delayMins}m est.)` : ''}
                </span>
                {simLive.lastPingSecs !== null && (
                  <span className="text-[11px] text-slate-500 tabular-nums">
                    · Ping {simLive.lastPingSecs}s ago
                  </span>
                )}
              </div>
            )}
        </div>

        <div className="mt-2 h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full transition-transform duration-200 origin-left rounded-full"
            style={{
              width: '100%',
              transform: `scaleX(${Math.max(0.02, liveEstimate.overallProgress)})`,
              backgroundColor:
                liveEstimate.status === 'en_route'
                  ? simLive.statusKind === 'delayed'
                    ? '#E11D48'
                    : simLive.statusKind === 'slight_delay'
                      ? '#D97706'
                      : routeMeta?.colorHex ?? '#0F766E'
                  : liveEstimate.status === 'completed'
                    ? '#64748B'
                    : '#CBD5E1',
            }}
          />
        </div>
      </div>

      {/* Expandable Full Route / Trip Stops toggle */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-800 hover:text-teal-950 py-1 cursor-pointer whitespace-nowrap"
        >
          {expanded ? (
            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>
            {expanded
              ? 'Hide full route stops'
              : hasExtraStops
                ? `Show full route (${fullStops.length} stops · ${leg.intermediateStops.length} on your trip)`
                : `Show full route (${fullStops.length} stops · ${intermediateCount} intermediate)`}
          </span>
        </button>

        <span className="text-xs text-slate-400">
          {simLive.isActive
            ? 'Simulated live GPS (demo) · Not official live feed'
            : 'Schedule-based estimate · Not live GPS'}
        </span>
      </div>

      {expanded && (
        <div className="mt-3 pt-3 border-t border-slate-100 space-y-3">
          {hasExtraStops && (
            <div
              role="group"
              aria-label="Route stop display scope"
              className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-medium"
            >
              <button
                type="button"
                onClick={() => setShowFullTimeline(true)}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                  showFullTimeline
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Full route ({fullStops.length} stops)
              </button>
              <button
                type="button"
                onClick={() => setShowFullTimeline(false)}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                  !showFullTimeline
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Your trip ({leg.intermediateStops.length} stops)
              </button>
            </div>
          )}

          <ol className="space-y-2.5">
            {displayedStops.map((stop, idx) => {
              const isFullView = showFullTimeline && hasExtraStops;
              const isBoard = isFullView ? idx === boardIdx : idx === 0;
              const isAlight = isFullView
                ? idx === alightIdx
                : idx === displayedStops.length - 1;
              const isBeforeBoard = isFullView && idx < boardIdx;
              const isAfterAlight = isFullView && idx > alightIdx;
              const isInSegment = !isBeforeBoard && !isAfterAlight;
              const tripIdx = isFullView ? idx - boardIdx : idx;
              const isPassed =
                isInSegment &&
                (liveEstimate.status === 'completed' ||
                  (liveEstimate.status === 'en_route' &&
                    tripIdx <= liveEstimate.currentSegmentIndex));
              const isBusAfterThisStop =
                isInSegment &&
                liveEstimate.status === 'en_route' &&
                tripIdx === liveEstimate.currentSegmentIndex;
              const isOriginTerminal = isFullView && idx === 0 && isBeforeBoard;
              const isEndTerminal =
                isFullView && idx === fullStops.length - 1 && isAfterAlight;

              return (
                <li key={`${stop.stopId}-${stop.time}-${idx}`} className="relative">
                  <div className="flex items-center justify-between gap-4 text-sm">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 border ${
                          isBoard || isAlight
                            ? 'bg-teal-700 border-teal-700'
                            : isBeforeBoard || isAfterAlight
                              ? 'bg-slate-100 border-slate-300'
                              : isPassed
                                ? 'bg-slate-400 border-slate-400'
                                : 'bg-white border-teal-600/60'
                        }`}
                        aria-hidden="true"
                      />
                      <span
                        className={`truncate ${
                          isBoard || isAlight
                            ? 'font-semibold text-slate-900'
                            : isBeforeBoard || isAfterAlight
                              ? 'text-slate-400'
                              : 'text-slate-700'
                        }`}
                      >
                        {getStopName(stop.stopId, stopMap)}
                      </span>
                      {(isBoard || isAlight) && (
                        <span className="text-xs font-medium text-teal-800 shrink-0">
                          {isBoard ? 'Board' : 'Alight'}
                        </span>
                      )}
                      {isOriginTerminal && (
                        <span className="text-[11px] text-slate-400 shrink-0">
                          Route start
                        </span>
                      )}
                      {isEndTerminal && (
                        <span className="text-[11px] text-slate-400 shrink-0">
                          Route end
                        </span>
                      )}
                    </div>
                    <span
                      className={`font-mono text-xs font-medium tabular-nums shrink-0 whitespace-nowrap ${
                        isBeforeBoard || isAfterAlight
                          ? 'text-slate-400'
                          : 'text-slate-700'
                      }`}
                    >
                      {formatTime12h(stop.time)}
                    </span>
                  </div>

                  {isBusAfterThisStop &&
                    tripIdx < leg.intermediateStops.length - 1 && (
                      <div className="ml-5 mt-1.5 mb-0.5 text-xs font-medium text-teal-800">
                        Estimated bus position between{' '}
                        {getStopName(stop.stopId, stopMap)} and{' '}
                        {getStopName(
                          leg.intermediateStops[tripIdx + 1].stopId,
                          stopMap
                        )}
                      </div>
                    )}
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
};

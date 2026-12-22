import React from 'react';
import { AlertTriangle, ArrowRightLeft, Map, Radio } from 'lucide-react';
import { RouteMeta, StopNode } from '../data/tgsrtcRoutes';
import {
  JourneyOption,
  estimateTripPosition,
  formatDuration,
  formatTime12h,
  getSimulatedLiveStatus,
  getStopName,
} from '../utils/journeyFinder';
import { LegTimeline } from './LegTimeline';

interface JourneyCardProps {
  journey: JourneyOption;
  rankIndex: number;
  isRecommended?: boolean;
  isSelectedOnMap: boolean;
  onSelectForMap: (journey: JourneyOption) => void;
  referenceMins: number;
  stopMap: Record<string, StopNode>;
  routesMeta: Record<string, RouteMeta>;
  roadDistanceLabel?: string | null;
}

export const JourneyCard: React.FC<JourneyCardProps> = ({
  journey,
  rankIndex,
  isRecommended = false,
  isSelectedOnMap,
  onSelectForMap,
  referenceMins,
  stopMap,
  routesMeta,
  roadDistanceLabel,
}) => {
  const routeChain = journey.legs.map((l) => l.trip.routeNumber).join(' → ');
  const totalStops = journey.legs.reduce(
    (sum, leg) => sum + leg.intermediateStops.length,
    0
  );

  const activeLegStatus = journey.legs
    .map((leg) => {
      const estimate = estimateTripPosition(
        leg.intermediateStops,
        referenceMins,
        stopMap
      );
      return getSimulatedLiveStatus(leg, estimate, referenceMins);
    })
    .find((status) => status.isActive);

  const liveBadgeTone =
    activeLegStatus?.statusKind === 'on_time'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : activeLegStatus?.statusKind === 'slight_delay'
        ? 'bg-amber-50 text-amber-800 border-amber-200'
        : 'bg-rose-50 text-rose-800 border-rose-200';

  const liveDotTone =
    activeLegStatus?.statusKind === 'on_time'
      ? 'bg-emerald-500'
      : activeLegStatus?.statusKind === 'slight_delay'
        ? 'bg-amber-500'
        : 'bg-rose-500';

  const transferSummary =
    journey.transfers === 0
      ? 'Direct bus · No change required'
      : journey.transfers === 1
        ? `1 change at ${getStopName(journey.transferPoints[0].stopId, stopMap)}`
        : `${journey.transfers} changes (${journey.transferPoints
            .map((t) => getStopName(t.stopId, stopMap))
            .join(' → ')})`;

  return (
    <article
      className={`bg-white rounded-xl border transition-colors ${
        isSelectedOnMap
          ? 'border-teal-700 ring-1 ring-teal-700/15'
          : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
            <span className="font-semibold text-slate-900">
              Option {rankIndex + 1}
              {isRecommended ? ' · Recommended' : ''}
            </span>
            {activeLegStatus ? (
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${liveBadgeTone}`}
                title="Simulated GPS tracking (demo estimate, not live TGSRTC telemetry)"
              >
                <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                  <span
                    className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${liveDotTone}`}
                  />
                  <span
                    className={`relative inline-flex rounded-full h-1.5 w-1.5 ${liveDotTone}`}
                  />
                </span>
                <Radio className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Live (sim): {activeLegStatus.badgeText}</span>
              </span>
            ) : (
              <span
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border border-slate-200 bg-slate-50 text-slate-600 whitespace-nowrap"
                title="Simulated live GPS activates when the bus is on route"
              >
                <span
                  className="inline-flex rounded-full h-1.5 w-1.5 bg-slate-400"
                  aria-hidden="true"
                />
                <span>GPS standby</span>
              </span>
            )}
            <span aria-hidden="true">·</span>
            <span className="font-mono font-semibold text-teal-800">
              {routeChain}
            </span>
            <span aria-hidden="true">·</span>
            <span>{transferSummary}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              Total {formatDuration(journey.totalDurationMins)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{totalStops} stops</span>
            {roadDistanceLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums text-slate-700 font-medium">
                  {roadDistanceLabel} road
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums whitespace-nowrap">
            {formatTime12h(journey.departureTime)} – {formatTime12h(journey.arrivalTime)}
          </div>

          <button
            type="button"
            onClick={() => onSelectForMap(journey)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isSelectedOnMap
                ? 'bg-teal-700 text-white border-teal-700'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Map className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isSelectedOnMap ? 'Shown on map' : 'Show on map'}</span>
          </button>
        </div>
      </div>

      <div className="px-5 py-4 divide-y divide-slate-100">
        {journey.legs.map((leg, idx) => {
          const transferAfter =
            idx < journey.legs.length - 1 ? journey.transferPoints[idx] : null;
          const nextLeg =
            idx < journey.legs.length - 1 ? journey.legs[idx + 1] : null;

          return (
            <React.Fragment key={`${leg.trip.tripId}-${idx}`}>
              <LegTimeline
                leg={leg}
                legIndex={idx}
                totalLegs={journey.legs.length}
                referenceMins={referenceMins}
                stopMap={stopMap}
                routesMeta={routesMeta}
                defaultExpanded={rankIndex === 0}
              />

              {transferAfter && nextLeg && (
                <div className="py-3">
                  <div
                    className={`rounded-lg px-3.5 py-2.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                      transferAfter.isTight
                        ? 'bg-amber-50/70 border-amber-200 text-amber-950'
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  >
                    <div className="flex items-start sm:items-center gap-2 text-xs">
                      {transferAfter.isTight ? (
                        <AlertTriangle
                          className="w-4 h-4 text-amber-700 shrink-0 mt-0.5 sm:mt-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <ArrowRightLeft
                          className="w-4 h-4 text-slate-500 shrink-0 mt-0.5 sm:mt-0"
                          aria-hidden="true"
                        />
                      )}
                      <div>
                        <span className="font-semibold">
                          Change at {getStopName(transferAfter.stopId, stopMap)}
                        </span>
                        <span className="text-slate-600">
                          {' '}
                          · Wait{' '}
                          <span className="font-mono font-medium tabular-nums">
                            {formatDuration(transferAfter.waitMins)}
                          </span>{' '}
                          for Bus{' '}
                          <span className="font-mono font-semibold">
                            {nextLeg.trip.routeNumber}
                          </span>
                        </span>
                      </div>
                    </div>

                    {transferAfter.isTight ? (
                      <span className="text-xs font-medium text-amber-800 shrink-0">
                        Tight connection: delay on {leg.trip.routeNumber} may
                        miss {nextLeg.trip.routeNumber}
                      </span>
                    ) : (
                      <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0 whitespace-nowrap">
                        Departs {formatTime12h(nextLeg.boardTime)}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </article>
  );
};

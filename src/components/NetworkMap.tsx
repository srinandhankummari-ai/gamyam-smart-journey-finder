import React, { useMemo } from 'react';
import { projectTelangana } from '../data/telanganaStops';
import { RouteMeta, StopNode, TransitDataset } from '../data/tgsrtcRoutes';
import {
  JourneyOption,
  estimateTripPosition,
  getSimulatedLiveStatus,
  getStopName,
} from '../utils/journeyFinder';

interface NetworkMapProps {
  dataset: TransitDataset;
  stopMap: Record<string, StopNode>;
  routesMeta: Record<string, RouteMeta>;
  selectedJourney: JourneyOption | null;
  sourceId: string;
  destinationId: string;
  referenceMins: number;
  onStopClick?: (stopId: string) => void;
}

const TELANGANA_BORDER_COORDS: [number, number][] = [
  [19.75, 78.52],
  [19.55, 79.10],
  [19.45, 79.58],
  [18.92, 79.90],
  [18.55, 80.28],
  [17.95, 80.75],
  [17.72, 81.00],
  [17.22, 80.65],
  [16.95, 80.10],
  [16.70, 79.60],
  [16.25, 79.10],
  [16.02, 78.55],
  [15.88, 78.05],
  [16.18, 77.65],
  [16.75, 77.42],
  [17.28, 77.48],
  [17.72, 77.50],
  [18.35, 77.78],
  [18.70, 77.82],
  [19.15, 77.88],
  [19.48, 78.15],
  [19.75, 78.52],
];

const TELANGANA_POLYGON_POINTS = TELANGANA_BORDER_COORDS.map(([lat, lng]) => {
  const { mapX, mapY } = projectTelangana(lat, lng);
  return `${mapX},${mapY}`;
}).join(' ');

export const NetworkMap: React.FC<NetworkMapProps> = ({
  dataset,
  stopMap,
  routesMeta,
  selectedJourney,
  sourceId,
  destinationId,
  referenceMins,
  onStopClick,
}) => {
  const routeLines = useMemo(() => {
    const seen = new Set<string>();
    const lines: { routeNumber: string; points: string }[] = [];

    for (const trip of dataset.trips) {
      if (seen.has(trip.routeNumber)) continue;
      seen.add(trip.routeNumber);
      const pts = trip.stops
        .map((s) => {
          const node = stopMap[s.stopId];
          return node ? `${node.mapX},${node.mapY}` : null;
        })
        .filter(Boolean)
        .join(' ');
      if (!pts) continue;
      lines.push({ routeNumber: trip.routeNumber, points: pts });
    }
    return lines;
  }, [dataset.trips, stopMap]);

  const activeStopIds = useMemo(() => {
    const set = new Set<string>();
    if (sourceId) set.add(sourceId);
    if (destinationId) set.add(destinationId);
    selectedJourney?.legs.forEach((leg) => {
      leg.intermediateStops.forEach((s) => set.add(s.stopId));
    });
    return set;
  }, [selectedJourney, sourceId, destinationId]);

  const transferStopIds = useMemo(() => {
    const set = new Set<string>();
    selectedJourney?.transferPoints.forEach((tp) => set.add(tp.stopId));
    return set;
  }, [selectedJourney]);

  const estimatedBusMarkers = useMemo(() => {
    if (!selectedJourney) return [];
    const markers: {
      routeNumber: string;
      x: number;
      y: number;
      color: string;
      badgeText: string;
      statusKind: 'on_time' | 'slight_delay' | 'delayed';
    }[] = [];

    for (const leg of selectedJourney.legs) {
      const est = estimateTripPosition(
        leg.intermediateStops,
        referenceMins,
        stopMap
      );
      if (est.status === 'en_route') {
        const sim = getSimulatedLiveStatus(leg, est, referenceMins);
        const s0 = stopMap[leg.intermediateStops[est.currentSegmentIndex]?.stopId];
        const s1 =
          stopMap[leg.intermediateStops[est.currentSegmentIndex + 1]?.stopId];
        if (s0 && s1 && sim.isActive && sim.statusKind !== 'upcoming' && sim.statusKind !== 'completed') {
          const x = s0.mapX + (s1.mapX - s0.mapX) * est.segmentProgress;
          const y = s0.mapY + (s1.mapY - s0.mapY) * est.segmentProgress;
          const statusColor =
            sim.statusKind === 'on_time'
              ? '#059669'
              : sim.statusKind === 'slight_delay'
                ? '#D97706'
                : '#E11D48';
          markers.push({
            routeNumber: leg.trip.routeNumber,
            x,
            y,
            color: statusColor,
            badgeText: sim.badgeText,
            statusKind: sim.statusKind,
          });
        }
      }
    }
    return markers;
  }, [selectedJourney, referenceMins, stopMap]);

  const labeledStops = useMemo(() => {
    const priorityIds = new Set<string>([
      'mgbs',
      'secunderabad-jbs',
      'adilabad',
      'nirmal',
      'asifabad',
      'mancherial',
      'nizamabad',
      'kamareddy',
      'karimnagar',
      'jagtial',
      'sircilla',
      'siddipet',
      'medak',
      'sangareddy',
      'vikarabad',
      'hanumakonda',
      'warangal',
      'bhupalpally',
      'mulugu',
      'yadagirigutta',
      'nalgonda',
      'suryapet',
      'khammam',
      'kothagudem',
      'bhadrachalam',
      'mahabubnagar',
      'narayanpet',
      'wanaparthy',
      'gadwal',
      'nagarkurnool',
      'kalwakurthy',
      'kondareddypally',
      'srisailam',
    ]);
    activeStopIds.forEach((id) => priorityIds.add(id));
    return priorityIds;
  }, [activeStopIds]);

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Journey Route Map across Telangana
          </h3>
          <p className="text-xs text-slate-500">
            {selectedJourney
              ? `${selectedJourney.legs
                  .map((l) => l.trip.routeNumber)
                  .join(' → ')} · ${getStopName(sourceId, stopMap)} to ${getStopName(
                  destinationId,
                  stopMap
                )}`
              : `${dataset.stops.length} local stops across all 33 Telangana districts`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-700 inline-block" />
            Origin / Dest
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-600 inline-block" />
            Transfer stop
          </span>
          {estimatedBusMarkers.length > 0 && (
            <span className="inline-flex items-center gap-1.5 text-emerald-800 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
              Active bus (simulated GPS)
            </span>
          )}
        </div>
      </div>

      <div className="bg-slate-50/60 p-2 sm:p-4 overflow-x-auto">
        <svg
          viewBox="0 0 1000 640"
          className="w-full min-w-[700px] h-auto select-none"
          role="img"
          aria-label="Telangana bus journey corridor map"
        >
          <defs>
            <pattern
              id="transit-grid"
              width="50"
              height="50"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 50 0 L 0 0 0 50"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="0.7"
              />
            </pattern>
          </defs>
          <rect width="1000" height="640" fill="url(#transit-grid)" rx="8" />

          <polygon
            points={TELANGANA_POLYGON_POINTS}
            fill="#FFFFFF"
            fillOpacity={0.78}
            stroke="#CBD5E1"
            strokeWidth={1.5}
            strokeLinejoin="round"
          />

          {routeLines.map((line) => (
            <polyline
              key={line.routeNumber}
              points={line.points}
              fill="none"
              stroke="#CBD5E1"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.4}
            />
          ))}

          {selectedJourney?.legs.map((leg, idx) => {
            const pts = leg.intermediateStops
              .map((s) => {
                const n = stopMap[s.stopId];
                return n ? `${n.mapX},${n.mapY}` : null;
              })
              .filter(Boolean)
              .join(' ');
            const color =
              routesMeta[leg.trip.routeNumber]?.colorHex ?? '#0F766E';

            return (
              <polyline
                key={`active-${leg.trip.tripId}-${idx}`}
                points={pts}
                fill="none"
                stroke={color}
                strokeWidth={4.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={idx > 0 ? '8 5' : undefined}
              />
            );
          })}

          {dataset.stops.map((stop) => {
            const isSource = stop.id === sourceId;
            const isDest = stop.id === destinationId;
            const isTransfer = transferStopIds.has(stop.id);
            const isActive = activeStopIds.has(stop.id);
            const showLabel = labeledStops.has(stop.id);

            let fill = '#FFFFFF';
            let stroke = '#94A3B8';
            let radius = stop.isHub ? 4.2 : 2.6;

            if (isSource || isDest) {
              fill = '#0F766E';
              stroke = '#FFFFFF';
              radius = 7.5;
            } else if (isTransfer) {
              fill = '#D97706';
              stroke = '#FFFFFF';
              radius = 7.5;
            } else if (isActive) {
              fill = '#0F172A';
              stroke = '#FFFFFF';
              radius = 4.6;
            }

            const labelBelow =
              stop.id === 'mgbs' ||
              stop.id === 'kondapreddypally' ||
              stop.id === 'hanumakonda' ||
              stop.id === 'warangal' ||
              stop.id === 'alampur' ||
              stop.id === 'narkatpally';

            const labelY = labelBelow ? stop.mapY + 15 : stop.mapY - 10;

            return (
              <g
                key={stop.id}
                onClick={() => onStopClick?.(stop.id)}
                className={onStopClick ? 'cursor-pointer' : undefined}
              >
                {(isSource || isDest || isTransfer) && (
                  <circle
                    cx={stop.mapX}
                    cy={stop.mapY}
                    r={12}
                    fill={isTransfer ? '#FEF3C7' : '#CCFBF1'}
                    opacity={0.8}
                  />
                )}
                <circle
                  cx={stop.mapX}
                  cy={stop.mapY}
                  r={radius}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={1.6}
                />
                {showLabel && (
                  <text
                    x={stop.mapX}
                    y={labelY}
                    textAnchor="middle"
                    className={`text-[10px] ${
                      isSource || isDest || isTransfer
                        ? 'fill-slate-950 font-semibold'
                        : isActive
                          ? 'fill-slate-800 font-medium'
                          : 'fill-slate-500 font-normal'
                    }`}
                  >
                    {stop.name
                      .replace(' Bus Station', '')
                      .replace(', Hyderabad', '')
                      .replace('Secunderabad Jubilee', 'Secbad JBS')}
                  </text>
                )}
                <title>
                  {stop.name} ({stop.district})
                </title>
              </g>
            );
          })}

          {estimatedBusMarkers.map((bus) => {
            const label = `${bus.routeNumber} · ${bus.badgeText}`;
            const width = Math.max(66, label.length * 6.2 + 12);
            return (
              <g
                key={bus.routeNumber}
                transform={`translate(${bus.x}, ${bus.y})`}
              >
                <title>
                  Bus {bus.routeNumber} (Simulated live GPS · {bus.badgeText})
                </title>
                <circle
                  cx={0}
                  cy={0}
                  r={11}
                  fill={bus.color}
                  opacity={0.22}
                  className="animate-ping"
                />
                <rect
                  x={-width / 2}
                  y={-26}
                  width={width}
                  height={19}
                  rx={9.5}
                  fill={bus.color}
                  stroke="#FFFFFF"
                  strokeWidth={1.2}
                />
                <text
                  x={0}
                  y={-13}
                  textAnchor="middle"
                  className="fill-white text-[9.5px] font-mono font-semibold"
                >
                  {label}
                </text>
                <circle
                  cx={0}
                  cy={0}
                  r={5.5}
                  fill={bus.color}
                  stroke="#FFFFFF"
                  strokeWidth={2}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

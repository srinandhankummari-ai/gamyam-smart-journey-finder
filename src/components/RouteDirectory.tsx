import React, { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import {
  RouteMeta,
  SERVICE_TYPE_INFO,
  SERVICE_TYPE_ORDER,
  ServiceType,
  StopNode,
  TransitDataset,
} from '../data/tgsrtcRoutes';
import { formatTime12h } from '../utils/journeyFinder';

interface RouteDirectoryProps {
  dataset: TransitDataset;
  stopMap: Record<string, StopNode>;
  onSelectRouteEndpoints: (fromStopId: string, toStopId: string) => void;
}

interface RouteRow {
  meta: RouteMeta;
  firstStopId: string;
  lastStopId: string;
  tripCount: number;
  stopCount: number;
  sampleTimes: string[];
  busCode: string;
}

export const RouteDirectory: React.FC<RouteDirectoryProps> = ({
  dataset,
  stopMap,
  onSelectRouteEndpoints,
}) => {
  const [selectedType, setSelectedType] = useState<'all' | ServiceType>('all');
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);

  const routes = useMemo<RouteRow[]>(() => {
    const grouped: Record<
      string,
      {
        tripCount: number;
        firstStopId: string;
        lastStopId: string;
        stopCount: number;
        sampleTimes: string[];
        busCode: string;
      }
    > = {};

    for (const trip of dataset.trips) {
      const existing = grouped[trip.routeNumber];
      if (!existing) {
        grouped[trip.routeNumber] = {
          tripCount: 1,
          firstStopId: trip.stops[0]?.stopId ?? '',
          lastStopId: trip.stops[trip.stops.length - 1]?.stopId ?? '',
          stopCount: trip.stops.length,
          sampleTimes: trip.stops[0]?.time ? [trip.stops[0].time] : [],
          busCode: trip.busCode,
        };
      } else {
        existing.tripCount += 1;
        if (
          trip.stops[0]?.stopId === existing.firstStopId &&
          trip.stops[0]?.time &&
          existing.sampleTimes.length < 4 &&
          !existing.sampleTimes.includes(trip.stops[0].time)
        ) {
          existing.sampleTimes.push(trip.stops[0].time);
        }
      }
    }

    return Object.values(dataset.routesMeta)
      .filter((meta) => Boolean(grouped[meta.routeNumber]))
      .map((meta) => ({
        meta,
        ...grouped[meta.routeNumber],
      }))
      .sort((a, b) => {
        const orderA = SERVICE_TYPE_ORDER.indexOf(a.meta.serviceType);
        const orderB = SERVICE_TYPE_ORDER.indexOf(b.meta.serviceType);
        if (orderA !== orderB) return orderA - orderB;
        return a.meta.routeNumber.localeCompare(b.meta.routeNumber);
      });
  }, [dataset]);

  const countsByType = useMemo(() => {
    const counts: Record<string, number> = { all: routes.length };
    for (const r of routes) {
      counts[r.meta.serviceType] = (counts[r.meta.serviceType] ?? 0) + 1;
    }
    return counts;
  }, [routes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return routes.filter((row) => {
      if (selectedType !== 'all' && row.meta.serviceType !== selectedType) {
        return false;
      }
      if (!q) return true;
      const fromName = stopMap[row.firstStopId]?.name.toLowerCase() ?? '';
      const toName = stopMap[row.lastStopId]?.name.toLowerCase() ?? '';
      return (
        row.meta.routeNumber.toLowerCase().includes(q) ||
        row.meta.name.toLowerCase().includes(q) ||
        row.meta.corridor.toLowerCase().includes(q) ||
        row.meta.serviceType.toLowerCase().includes(q) ||
        row.meta.description.toLowerCase().includes(q) ||
        fromName.includes(q) ||
        toName.includes(q)
      );
    });
  }, [routes, selectedType, query, stopMap]);

  const visibleRows = showAll ? filtered : filtered.slice(0, 18);

  return (
    <section
      id="route-directory"
      className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-5"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Fleet &amp; route reference · {routes.length} routes across{' '}
            {SERVICE_TYPE_ORDER.length} TGSRTC bus types
          </p>
          <h2 className="mt-0.5 text-lg font-bold text-slate-950">
            Bus Types &amp; Route Number Directory
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Search by route number (like 225L, 90L, 156, AJ, K121, MPT3,
            WGL-IND) or filter by service class to load any route directly.
          </p>
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowAll(false);
            }}
            placeholder="Search route number or corridor"
            aria-label="Search bus route number or corridor"
            className="w-full h-10 pl-9 pr-8 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700/25 focus:border-teal-700"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear route search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Bus type selector strip */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            setSelectedType('all');
            setShowAll(false);
          }}
          className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
            selectedType === 'all'
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
          }`}
        >
          All types ({countsByType.all ?? 0})
        </button>

        {SERVICE_TYPE_ORDER.map((type) => {
          const count = countsByType[type] ?? 0;
          if (count === 0) return null;
          const isActive = selectedType === type;
          return (
            <button
              key={type}
              type="button"
              onClick={() => {
                setSelectedType(type);
                setShowAll(false);
              }}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'text-white border-transparent'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
              style={
                isActive
                  ? { backgroundColor: SERVICE_TYPE_INFO[type].accentColor }
                  : undefined
              }
            >
              {type} ({count})
            </button>
          );
        })}
      </div>

      {/* Selected class summary */}
      {selectedType !== 'all' && (
        <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200/80 rounded-lg px-3.5 py-2 flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <span
            className="font-semibold"
            style={{ color: SERVICE_TYPE_INFO[selectedType].accentColor }}
          >
            {SERVICE_TYPE_INFO[selectedType].label}
          </span>
          <span aria-hidden="true">·</span>
          <span>{SERVICE_TYPE_INFO[selectedType].shortDesc}</span>
          {SERVICE_TYPE_INFO[selectedType].freeForWomenMahalakshmi && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-800 font-medium">
                Free travel eligible under Mahalakshmi scheme
              </span>
            </>
          )}
        </div>
      )}

      {/* Route rows */}
      {filtered.length === 0 ? (
        <div className="py-8 text-center text-sm text-slate-500">
          No routes matched "{query}". Try a route number like 225L, 90L, AJ,
          K121, or MPT3.
        </div>
      ) : (
        <div className="divide-y divide-slate-100 border-t border-slate-100">
          {visibleRows.map((row) => {
            const info = SERVICE_TYPE_INFO[row.meta.serviceType];
            return (
              <div
                key={row.meta.routeNumber}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-slate-50/70 px-2 -mx-2 rounded-lg transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span
                      className="font-mono text-sm font-bold tabular-nums shrink-0"
                      style={{
                        color: row.meta.colorHex ?? info.accentColor,
                      }}
                    >
                      {row.meta.routeNumber}
                    </span>
                    <span className="text-sm font-semibold text-slate-900 truncate">
                      {row.meta.name}
                    </span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                    <span
                      className="font-medium"
                      style={{ color: info.accentColor }}
                    >
                      {row.meta.serviceType}
                    </span>
                    {info.isAc && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>AC</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{row.stopCount} stops</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {row.tripCount} daily trips
                    </span>
                    {row.sampleTimes.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          Dep: {row.sampleTimes.map(formatTime12h).join(', ')}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onSelectRouteEndpoints(row.firstStopId, row.lastStopId)
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-teal-800 bg-white border border-slate-200 hover:border-teal-700 hover:bg-teal-50/40 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
                >
                  <span>Search route</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {filtered.length > 18 && (
        <div className="pt-1 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-lg transition-colors cursor-pointer"
          >
            {showAll
              ? 'Show fewer routes'
              : `Show all ${filtered.length} routes`}
          </button>
        </div>
      )}
    </section>
  );
};

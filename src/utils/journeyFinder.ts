import {
  BUILTIN_DATASET,
  BusTrip,
  RouteMeta,
  StopNode,
  TransitDataset,
  TripStop,
} from '../data/tgsrtcRoutes';

export interface JourneyLeg {
  trip: BusTrip;
  boardStopId: string;
  boardTime: string;
  alightStopId: string;
  alightTime: string;
  intermediateStops: TripStop[];
  durationMins: number;
}

export interface TransferPoint {
  stopId: string;
  waitMins: number;
  isTight: boolean;
}

export interface JourneyOption {
  id: string;
  transfers: number;
  legs: JourneyLeg[];
  transferPoints: TransferPoint[];
  departureTime: string;
  arrivalTime: string;
  totalDurationMins: number;
}

export interface JourneySearchResult {
  sourceId: string;
  destinationId: string;
  priorityType: 'direct' | 'connecting' | 'none';
  directJourneys: JourneyOption[];
  connectingJourneys: JourneyOption[];
}

export interface TripLiveEstimate {
  status: 'upcoming' | 'en_route' | 'completed';
  statusLabel: string;
  currentSegmentIndex: number;
  segmentProgress: number;
  overallProgress: number;
  nextStopId: string | null;
  etaNextStopMins: number | null;
}

export interface SimulatedLiveStatus {
  isActive: boolean;
  delayMins: number;
  statusKind: 'on_time' | 'slight_delay' | 'delayed' | 'upcoming' | 'completed';
  badgeText: string;
  lastPingSecs: number | null;
  adjustedEtaNextStopMins: number | null;
  adjustedAlightTime: string | null;
}

export interface StopTripRef {
  trip: BusTrip;
  stopIdx: number;
}

export interface TransitIndex {
  dataset: TransitDataset;
  stopMap: Record<string, StopNode>;
  stopToTrips: Map<string, StopTripRef[]>;
}

export function buildTransitIndex(dataset: TransitDataset): TransitIndex {
  const stopMap: Record<string, StopNode> = {};
  for (const s of dataset.stops) {
    stopMap[s.id] = s;
  }

  const stopToTrips = new Map<string, StopTripRef[]>();
  for (const trip of dataset.trips) {
    for (let i = 0; i < trip.stops.length; i++) {
      const stopId = trip.stops[i].stopId;
      let arr = stopToTrips.get(stopId);
      if (!arr) {
        arr = [];
        stopToTrips.set(stopId, arr);
      }
      arr.push({ trip, stopIdx: i });
    }
  }

  return { dataset, stopMap, stopToTrips };
}

export const DEFAULT_TRANSIT_INDEX = buildTransitIndex(BUILTIN_DATASET);

export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function minutesToHHMM(totalMins: number): string {
  const clamped = ((totalMins % 1440) + 1440) % 1440;
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatTime12h(hhmm: string): string {
  if (!hhmm || !hhmm.includes(':')) return hhmm;
  const [hRaw, mRaw] = hhmm.split(':');
  const h = Number(hRaw);
  const m = Number(mRaw);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return hhmm;
  const normH = ((h % 24) + 24) % 24;
  const period = normH >= 12 ? 'PM' : 'AM';
  const hour12 = normH % 12 === 0 ? 12 : normH % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatDuration(mins: number): string {
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export function getStopName(
  stopId: string,
  stopMap: Record<string, StopNode> = DEFAULT_TRANSIT_INDEX.stopMap
): string {
  return stopMap[stopId]?.name ?? stopId;
}

function durationBetween(startHHMM: string, endHHMM: string): number {
  let diff = toMinutes(endHHMM) - toMinutes(startHHMM);
  if (diff < 0) diff += 1440;
  return Math.max(1, diff);
}

function buildLeg(trip: BusTrip, boardIdx: number, alightIdx: number): JourneyLeg {
  const slice = trip.stops.slice(boardIdx, alightIdx + 1);
  const board = slice[0];
  const alight = slice[slice.length - 1];
  return {
    trip,
    boardStopId: board.stopId,
    boardTime: board.time,
    alightStopId: alight.stopId,
    alightTime: alight.time,
    intermediateStops: slice,
    durationMins: durationBetween(board.time, alight.time),
  };
}

export function findDirectBuses(
  index: TransitIndex,
  sourceId: string,
  destinationId: string,
  referenceMins?: number
): JourneyOption[] {
  if (!sourceId || !destinationId || sourceId === destinationId) return [];

  const sourceRefs = index.stopToTrips.get(sourceId) ?? [];
  const results: JourneyOption[] = [];

  for (const { trip, stopIdx: srcIdx } of sourceRefs) {
    let dstIdx = -1;
    for (let i = srcIdx + 1; i < trip.stops.length; i++) {
      if (trip.stops[i].stopId === destinationId) {
        dstIdx = i;
        break;
      }
    }
    if (dstIdx > srcIdx) {
      const leg = buildLeg(trip, srcIdx, dstIdx);
      results.push({
        id: `direct-${trip.tripId}-${sourceId}-${destinationId}`,
        transfers: 0,
        legs: [leg],
        transferPoints: [],
        departureTime: leg.boardTime,
        arrivalTime: leg.alightTime,
        totalDurationMins: leg.durationMins,
      });
    }
  }

  return results
    .sort((a, b) => {
      if (referenceMins !== undefined) {
        const aUpcoming = toMinutes(a.departureTime) >= referenceMins - 5;
        const bUpcoming = toMinutes(b.departureTime) >= referenceMins - 5;
        if (aUpcoming !== bUpcoming) return aUpcoming ? -1 : 1;
      }
      const depDiff = toMinutes(a.departureTime) - toMinutes(b.departureTime);
      if (depDiff !== 0) return depDiff;
      return a.totalDurationMins - b.totalDurationMins;
    })
    .slice(0, 24);
}

const MIN_TRANSFER_MINS = 10;
const MAX_TRANSFER_MINS = 420;

function hubScore(stopId: string, stopMap: Record<string, StopNode>): number {
  if (stopId === 'mgbs' || stopId === 'secunderabad-jbs') return 3;
  if (
    stopId === 'afzalgunj' ||
    stopId === 'amangal' ||
    stopId === 'kalwakurthy' ||
    stopId === 'karimnagar' ||
    stopId === 'warangal' ||
    stopId === 'hanumakonda' ||
    stopId === 'mahabubnagar' ||
    stopId === 'nizamabad' ||
    stopId === 'khammam' ||
    stopId === 'nalgonda'
  ) {
    return 2;
  }
  return stopMap[stopId]?.isHub ? 1 : 0;
}

function geoDistKm(
  a: StopNode | undefined,
  b: StopNode | undefined
): number {
  if (!a || !b) return 0;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/**
 * True if any leg loops back through the origin or revisits a stop already
 * passed on an earlier leg (or passes the destination before the final stop).
 */
function hasInvalidLoop(
  legs: JourneyLeg[],
  sourceId: string,
  destinationId: string
): boolean {
  const visited = new Set<string>([sourceId]);
  for (let lIdx = 0; lIdx < legs.length; lIdx++) {
    const stops = legs[lIdx].intermediateStops;
    for (let sIdx = 1; sIdx < stops.length; sIdx++) {
      const id = stops[sIdx].stopId;
      const isFinalStop = lIdx === legs.length - 1 && sIdx === stops.length - 1;
      if (id === destinationId && !isFinalStop) return true;
      if (visited.has(id)) return true;
      visited.add(id);
    }
  }
  return false;
}

/**
 * Checks whether every transfer moves toward the destination instead of
 * traveling away from it first. Allows a small hub tolerance so diagonal
 * highway interchanges remain reachable.
 */
function isForwardMovingJourney(
  legs: JourneyLeg[],
  sourceId: string,
  destinationId: string,
  stopMap: Record<string, StopNode>
): boolean {
  const srcNode = stopMap[sourceId];
  const dstNode = stopMap[destinationId];
  if (!srcNode || !dstNode) return true;

  const directDist = geoDistKm(srcNode, dstNode);
  let prevDistToDst = directDist;

  for (let i = 0; i < legs.length - 1; i++) {
    const legStartNode = stopMap[legs[i].boardStopId];
    const transferNode = stopMap[legs[i].alightStopId];
    if (!transferNode || !legStartNode) continue;

    const transferDistToDst = geoDistKm(transferNode, dstNode);
    const legDist = geoDistKm(legStartNode, transferNode);

    // Transfer stop must strictly get closer to the destination (not overshoot or retreat)
    if (transferDistToDst >= prevDistToDst - 0.1) {
      return false;
    }

    // Check directional heading: vector (legStart -> transfer) must point toward (legStart -> dst),
    // never backward (prevents going north to a hub before heading south past your boarding stop).
    if (legDist > 1.0 && prevDistToDst > 1.0) {
      const cosScale = Math.cos(((legStartNode.lat + dstNode.lat) * Math.PI) / 360);
      const vx = (transferNode.lng - legStartNode.lng) * cosScale;
      const vy = transferNode.lat - legStartNode.lat;
      const wx = (dstNode.lng - legStartNode.lng) * cosScale;
      const wy = dstNode.lat - legStartNode.lat;
      const vLen = Math.hypot(vx, vy);
      const wLen = Math.hypot(wx, wy);
      if (vLen > 0 && wLen > 0) {
        const cosAngle = (vx * wx + vy * wy) / (vLen * wLen);
        if (cosAngle < 0.15) return false;
      }
    }

    // Reject trips where a transfer overshoots past the destination along the corridor
    if (directDist > 3 && legDist > directDist * 1.05 + 1.5) {
      return false;
    }
    prevDistToDst = transferDistToDst;
  }

  return true;
}

function journeyDetourRatio(
  legs: JourneyLeg[],
  sourceId: string,
  destinationId: string,
  stopMap: Record<string, StopNode>
): number {
  const directDist = Math.max(
    1,
    geoDistKm(stopMap[sourceId], stopMap[destinationId])
  );
  let totalLegDist = 0;
  for (const leg of legs) {
    totalLegDist += geoDistKm(
      stopMap[leg.boardStopId],
      stopMap[leg.alightStopId]
    );
  }
  return totalLegDist / directDist;
}

export function findConnectingBuses(
  index: TransitIndex,
  sourceId: string,
  destinationId: string,
  referenceMins?: number
): JourneyOption[] {
  if (!sourceId || !destinationId || sourceId === destinationId) return [];

  const sourceRefs = index.stopToTrips.get(sourceId) ?? [];
  const destRefs = index.stopToTrips.get(destinationId) ?? [];
  if (sourceRefs.length === 0 || destRefs.length === 0) return [];

  const dstNode = index.stopMap[destinationId];
  const srcNode = index.stopMap[sourceId];
  const directDistKm = geoDistKm(srcNode, dstNode);

  const stopToDestLegs = new Map<
    string,
    { trip: BusTrip; boardIdx: number; dstIdx: number; depMins: number }[]
  >();

  for (const { trip, stopIdx: dstIdx } of destRefs) {
    // Only consider stops on this trip that do NOT pass back through sourceId before dstIdx
    let lastSourceBeforeDst = -1;
    for (let j = dstIdx - 1; j >= 0; j--) {
      if (trip.stops[j].stopId === sourceId) {
        lastSourceBeforeDst = j;
        break;
      }
    }
    const minBoardIdx = lastSourceBeforeDst + 1;
    for (let j = minBoardIdx; j < dstIdx; j++) {
      const boardStopId = trip.stops[j].stopId;
      if (boardStopId === sourceId || boardStopId === destinationId) continue;
      let list = stopToDestLegs.get(boardStopId);
      if (!list) {
        list = [];
        stopToDestLegs.set(boardStopId, list);
      }
      list.push({
        trip,
        boardIdx: j,
        dstIdx,
        depMins: toMinutes(trip.stops[j].time),
      });
    }
  }

  // 1-transfer search
  const oneTransferCandidates = new Map<string, JourneyOption>();

  for (const { trip: trip1, stopIdx: srcIdx } of sourceRefs) {
    const pairBest = new Map<
      string,
      {
        trip2: BusTrip;
        t1Idx: number;
        t2Idx: number;
        dstIdx: number;
        waitMins: number;
        score: number;
      }
    >();

    for (let i = srcIdx + 1; i < trip1.stops.length; i++) {
      const tStop = trip1.stops[i];
      // Stop immediately once trip1 hits the destination so we never overshoot and backtrack
      if (tStop.stopId === destinationId) break;
      if (tStop.stopId === sourceId) continue;

      const arr1 = toMinutes(tStop.time);
      const candidates = stopToDestLegs.get(tStop.stopId);
      if (!candidates) continue;

      const tNode = index.stopMap[tStop.stopId];
      const tDistToDst = geoDistKm(tNode, dstNode);
      const movesForward =
        tDistToDst <= directDistKm + Math.max(1.5, Math.min(8, directDistKm * 0.12));

      for (const c of candidates) {
        if (
          c.trip.tripId === trip1.tripId ||
          c.trip.routeNumber === trip1.routeNumber
        ) {
          continue;
        }
        const waitMins = c.depMins - arr1;
        if (waitMins < MIN_TRANSFER_MINS || waitMins > MAX_TRANSFER_MINS) {
          continue;
        }
        const leg1Preview = buildLeg(trip1, srcIdx, i);
        const leg2Preview = buildLeg(c.trip, c.boardIdx, c.dstIdx);
        if (hasInvalidLoop([leg1Preview, leg2Preview], sourceId, destinationId)) {
          continue;
        }
        // Strongly prioritize transfers that move toward the destination
        const forwardBonus = movesForward ? 5000 : -5000;
        const progressBonus = Math.round((directDistKm - tDistToDst) * 10);
        const score =
          forwardBonus +
          hubScore(tStop.stopId, index.stopMap) * 400 +
          progressBonus -
          waitMins;
        const prev = pairBest.get(c.trip.tripId);
        if (!prev || score > prev.score) {
          pairBest.set(c.trip.tripId, {
            trip2: c.trip,
            t1Idx: i,
            t2Idx: c.boardIdx,
            dstIdx: c.dstIdx,
            waitMins,
            score,
          });
        }
      }
    }

    for (const match of pairBest.values()) {
      const leg1 = buildLeg(trip1, srcIdx, match.t1Idx);
      const leg2 = buildLeg(match.trip2, match.t2Idx, match.dstIdx);
      if (hasInvalidLoop([leg1, leg2], sourceId, destinationId)) continue;

      const transferStopId = leg1.alightStopId;
      const totalDurationMins =
        leg1.durationMins + match.waitMins + leg2.durationMins;
      if (totalDurationMins <= 0) continue;

      const key = `${trip1.tripId}>${match.trip2.tripId}`;
      oneTransferCandidates.set(key, {
        id: `1x-${trip1.tripId}-${transferStopId}-${match.trip2.tripId}`,
        transfers: 1,
        legs: [leg1, leg2],
        transferPoints: [
          {
            stopId: transferStopId,
            waitMins: match.waitMins,
            isTight: match.waitMins < 25,
          },
        ],
        departureTime: leg1.boardTime,
        arrivalTime: leg2.alightTime,
        totalDurationMins,
      });
    }
  }

  const allOneTransfer = Array.from(oneTransferCandidates.values());
  const forwardOneTransfer = allOneTransfer.filter((opt) =>
    isForwardMovingJourney(opt.legs, sourceId, destinationId, index.stopMap)
  );
  const oneTransferList = (
    forwardOneTransfer.length > 0 ? forwardOneTransfer : allOneTransfer
  ).sort((a, b) => {
    const arrDiff = toMinutes(a.arrivalTime) - toMinutes(b.arrivalTime);
    if (arrDiff !== 0) return arrDiff;
    return a.totalDurationMins - b.totalDurationMins;
  });

  // 2-transfer search when forward 1-transfer options are fewer than 4
  const twoTransferCandidates = new Map<string, JourneyOption>();

  if (oneTransferList.length < 4) {
    for (const { trip: trip1, stopIdx: srcIdx } of sourceRefs) {
      for (let i1 = srcIdx + 1; i1 < trip1.stops.length; i1++) {
        const hub1 = trip1.stops[i1];
        // Stop before overshooting destination
        if (hub1.stopId === destinationId) break;
        if (hub1.stopId === sourceId) continue;

        const arr1 = toMinutes(hub1.time);
        const midRefs = index.stopToTrips.get(hub1.stopId) ?? [];

        for (const { trip: trip2, stopIdx: h1OnTrip2 } of midRefs) {
          if (trip2.routeNumber === trip1.routeNumber) continue;
          const wait1 = toMinutes(trip2.stops[h1OnTrip2].time) - arr1;
          if (wait1 < MIN_TRANSFER_MINS || wait1 > MAX_TRANSFER_MINS) continue;

          for (let i2 = h1OnTrip2 + 1; i2 < trip2.stops.length; i2++) {
            const hub2 = trip2.stops[i2];
            if (hub2.stopId === destinationId) break;
            if (hub2.stopId === sourceId) break;
            if (hub2.stopId === hub1.stopId) continue;

            const arr2 = toMinutes(hub2.time);
            const finalLegs = stopToDestLegs.get(hub2.stopId);
            if (!finalLegs) continue;

            for (const c3 of finalLegs) {
              if (
                c3.trip.routeNumber === trip2.routeNumber ||
                c3.trip.routeNumber === trip1.routeNumber
              ) {
                continue;
              }
              const wait2 = c3.depMins - arr2;
              if (wait2 < MIN_TRANSFER_MINS || wait2 > MAX_TRANSFER_MINS) {
                continue;
              }

              const leg1 = buildLeg(trip1, srcIdx, i1);
              const leg2 = buildLeg(trip2, h1OnTrip2, i2);
              const leg3 = buildLeg(c3.trip, c3.boardIdx, c3.dstIdx);
              if (hasInvalidLoop([leg1, leg2, leg3], sourceId, destinationId)) {
                continue;
              }
              const totalDurationMins =
                leg1.durationMins +
                wait1 +
                leg2.durationMins +
                wait2 +
                leg3.durationMins;
              if (totalDurationMins <= 0) continue;

              const key = `${trip1.tripId}>${trip2.tripId}>${c3.trip.tripId}`;
              const existing = twoTransferCandidates.get(key);
              if (!existing || totalDurationMins < existing.totalDurationMins) {
                twoTransferCandidates.set(key, {
                  id: `2x-${trip1.tripId}-${hub1.stopId}-${trip2.tripId}-${hub2.stopId}-${c3.trip.tripId}`,
                  transfers: 2,
                  legs: [leg1, leg2, leg3],
                  transferPoints: [
                    { stopId: hub1.stopId, waitMins: wait1, isTight: wait1 < 25 },
                    { stopId: hub2.stopId, waitMins: wait2, isTight: wait2 < 25 },
                  ],
                  departureTime: leg1.boardTime,
                  arrivalTime: leg3.alightTime,
                  totalDurationMins,
                });
              }
            }
          }
        }
      }
    }
  }

  const allTwoTransfer = Array.from(twoTransferCandidates.values());
  const forwardTwoTransfer = allTwoTransfer.filter((opt) =>
    isForwardMovingJourney(opt.legs, sourceId, destinationId, index.stopMap)
  );
  const twoTransferList = (
    forwardTwoTransfer.length > 0 ? forwardTwoTransfer : allTwoTransfer
  ).sort((a, b) => {
    const arrDiff = toMinutes(a.arrivalTime) - toMinutes(b.arrivalTime);
    if (arrDiff !== 0) return arrDiff;
    return a.totalDurationMins - b.totalDurationMins;
  });

  // If neither 1-transfer nor 2-transfer found, perform BFS up to 3 transfers
  let threeTransferList: JourneyOption[] = [];
  if (oneTransferList.length === 0 && twoTransferList.length === 0) {
    threeTransferList = findThreeTransferFallback(index, sourceId, destinationId);
  }

  const merged = [...oneTransferList, ...twoTransferList, ...threeTransferList];
  const strictlyForward = merged.filter((opt) =>
    isForwardMovingJourney(opt.legs, sourceId, destinationId, index.stopMap)
  );
  const combined =
    strictlyForward.length > 0
      ? strictlyForward
      : merged.sort(
          (a, b) =>
            journeyDetourRatio(a.legs, sourceId, destinationId, index.stopMap) -
            journeyDetourRatio(b.legs, sourceId, destinationId, index.stopMap)
        );

  if (referenceMins !== undefined) {
    combined.sort((a, b) => {
      const aUpcoming = toMinutes(a.departureTime) >= referenceMins - 5;
      const bUpcoming = toMinutes(b.departureTime) >= referenceMins - 5;
      if (aUpcoming !== bUpcoming) return aUpcoming ? -1 : 1;
      if (a.transfers !== b.transfers) return a.transfers - b.transfers;
      const arrDiff = toMinutes(a.arrivalTime) - toMinutes(b.arrivalTime);
      if (arrDiff !== 0) return arrDiff;
      return a.totalDurationMins - b.totalDurationMins;
    });
  }

  const seenRouteChains = new Set<string>();
  const diverse: JourneyOption[] = [];

  for (const opt of combined) {
    const chainSig = `${opt.legs.map((l) => l.trip.routeNumber).join('>')}|${opt.departureTime}|${opt.arrivalTime}`;
    if (seenRouteChains.has(chainSig)) continue;
    seenRouteChains.add(chainSig);
    diverse.push(opt);
    if (diverse.length >= 12) break;
  }

  return diverse;
}

function findThreeTransferFallback(
  index: TransitIndex,
  sourceId: string,
  destinationId: string
): JourneyOption[] {
  interface BfsState {
    stopId: string;
    legs: JourneyLeg[];
    transfers: TransferPoint[];
    currentMins: number;
  }

  const queue: BfsState[] = [
    { stopId: sourceId, legs: [], transfers: [], currentMins: 0 },
  ];
  const bestArrivalAtStop = new Map<string, number>();
  const found: JourneyOption[] = [];

  while (queue.length > 0 && found.length < 5) {
    const state = queue.shift()!;
    if (state.legs.length >= 4) continue;

    const refs = index.stopToTrips.get(state.stopId) ?? [];
    for (const { trip, stopIdx } of refs) {
      if (state.legs.some((l) => l.trip.routeNumber === trip.routeNumber)) {
        continue;
      }
      const depMins = toMinutes(trip.stops[stopIdx].time);
      if (state.legs.length > 0) {
        const wait = depMins - state.currentMins;
        if (wait < MIN_TRANSFER_MINS) continue;
      }

      for (let j = stopIdx + 1; j < trip.stops.length; j++) {
        const nextStop = trip.stops[j];
        if (nextStop.stopId === sourceId) break;
        const arrMins = toMinutes(nextStop.time);
        const leg = buildLeg(trip, stopIdx, j);
        const nextLegs = [...state.legs, leg];
        if (hasInvalidLoop(nextLegs, sourceId, destinationId)) {
          if (nextStop.stopId === destinationId) break;
          continue;
        }
        const nextTransfers =
          state.legs.length > 0
            ? [
                ...state.transfers,
                {
                  stopId: state.stopId,
                  waitMins: depMins - state.currentMins,
                  isTight: depMins - state.currentMins < 25,
                },
              ]
            : [];

        if (nextStop.stopId === destinationId) {
          const totalDurationMins =
            nextLegs.reduce((sum, l) => sum + l.durationMins, 0) +
            nextTransfers.reduce((sum, tr) => sum + tr.waitMins, 0);
          found.push({
            id: `multi-${nextLegs.map((l) => l.trip.tripId).join('-')}`,
            transfers: nextLegs.length - 1,
            legs: nextLegs,
            transferPoints: nextTransfers,
            departureTime: nextLegs[0].boardTime,
            arrivalTime: leg.alightTime,
            totalDurationMins: Math.max(1, totalDurationMins),
          });
          break;
        }

        if (nextLegs.length < 4 && index.stopMap[nextStop.stopId]?.isHub) {
          const prevBest = bestArrivalAtStop.get(nextStop.stopId);
          if (prevBest === undefined || arrMins < prevBest) {
            bestArrivalAtStop.set(nextStop.stopId, arrMins);
            queue.push({
              stopId: nextStop.stopId,
              legs: nextLegs,
              transfers: nextTransfers,
              currentMins: arrMins,
            });
          }
        }
      }
      if (found.length >= 5) break;
    }
  }

  return found.sort((a, b) => a.totalDurationMins - b.totalDurationMins);
}

export function findJourneys(
  sourceId: string,
  destinationId: string,
  index: TransitIndex = DEFAULT_TRANSIT_INDEX,
  referenceMins?: number
): JourneySearchResult {
  const directJourneys = findDirectBuses(
    index,
    sourceId,
    destinationId,
    referenceMins
  );
  const rawConnecting = findConnectingBuses(
    index,
    sourceId,
    destinationId,
    referenceMins
  );

  if (directJourneys.length > 0) {
    const forwardAlternatives = rawConnecting.filter((opt) =>
      isForwardMovingJourney(opt.legs, sourceId, destinationId, index.stopMap)
    );
    return {
      sourceId,
      destinationId,
      priorityType: 'direct',
      directJourneys,
      connectingJourneys: forwardAlternatives,
    };
  }

  const connectingJourneys = rawConnecting;

  if (connectingJourneys.length > 0) {
    return {
      sourceId,
      destinationId,
      priorityType: 'connecting',
      directJourneys: [],
      connectingJourneys,
    };
  }

  return {
    sourceId,
    destinationId,
    priorityType: 'none',
    directJourneys: [],
    connectingJourneys: [],
  };
}

export function estimateTripPosition(
  stops: TripStop[],
  referenceMins: number,
  stopMap: Record<string, StopNode> = DEFAULT_TRANSIT_INDEX.stopMap
): TripLiveEstimate {
  if (stops.length === 0) {
    return {
      status: 'upcoming',
      statusLabel: 'No stops',
      currentSegmentIndex: 0,
      segmentProgress: 0,
      overallProgress: 0,
      nextStopId: null,
      etaNextStopMins: null,
    };
  }

  const absMins: number[] = [];
  for (let i = 0; i < stops.length; i++) {
    let m = toMinutes(stops[i].time);
    if (i > 0) {
      while (m < absMins[i - 1]) m += 1440;
    }
    absMins.push(m);
  }

  const firstMins = absMins[0];
  const lastMins = absMins[absMins.length - 1];
  const wrapsMidnight = lastMins >= 1440;
  const effectiveRef =
    wrapsMidnight && referenceMins < lastMins - 1440
      ? referenceMins + 1440
      : referenceMins;

  if (effectiveRef < firstMins) {
    const diff = firstMins - effectiveRef;
    return {
      status: 'upcoming',
      statusLabel: `Departs in ${formatDuration(diff)} (at ${formatTime12h(stops[0].time)})`,
      currentSegmentIndex: 0,
      segmentProgress: 0,
      overallProgress: 0,
      nextStopId: stops[0].stopId,
      etaNextStopMins: diff,
    };
  }

  if (effectiveRef >= lastMins) {
    return {
      status: 'completed',
      statusLabel: `Today's trip arrived ${formatTime12h(stops[stops.length - 1].time)} · Next run tomorrow at ${formatTime12h(stops[0].time)}`,
      currentSegmentIndex: stops.length - 1,
      segmentProgress: 1,
      overallProgress: 1,
      nextStopId: null,
      etaNextStopMins: null,
    };
  }

  for (let i = 0; i < stops.length - 1; i++) {
    const t0 = absMins[i];
    const t1 = absMins[i + 1];
    if (effectiveRef >= t0 && effectiveRef < t1) {
      const segLen = Math.max(1, t1 - t0);
      const segProgress = (effectiveRef - t0) / segLen;
      const overallProgress = (i + segProgress) / Math.max(1, stops.length - 1);
      const eta = t1 - effectiveRef;
      return {
        status: 'en_route',
        statusLabel: `Passing ${getStopName(stops[i].stopId, stopMap)} → ${getStopName(stops[i + 1].stopId, stopMap)}`,
        currentSegmentIndex: i,
        segmentProgress: segProgress,
        overallProgress,
        nextStopId: stops[i + 1].stopId,
        etaNextStopMins: eta,
      };
    }
  }

  return {
    status: 'completed',
    statusLabel: `Today's trip arrived ${formatTime12h(stops[stops.length - 1].time)} · Next run tomorrow at ${formatTime12h(stops[0].time)}`,
    currentSegmentIndex: stops.length - 1,
    segmentProgress: 1,
    overallProgress: 1,
    nextStopId: null,
    etaNextStopMins: null,
  };
}

function stableHash(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Generates a deterministic simulated live GPS status for active buses
 * (shifted gradually in 5-minute buckets so badges stay realistic without jitter).
 */
export function getSimulatedLiveStatus(
  leg: JourneyLeg,
  liveEstimate: TripLiveEstimate,
  referenceMins: number
): SimulatedLiveStatus {
  if (liveEstimate.status !== 'en_route') {
    return {
      isActive: false,
      delayMins: 0,
      statusKind: liveEstimate.status,
      badgeText: liveEstimate.status === 'upcoming' ? 'Scheduled' : 'Completed',
      lastPingSecs: null,
      adjustedEtaNextStopMins: liveEstimate.etaNextStopMins,
      adjustedAlightTime: null,
    };
  }

  const bucket = Math.floor(referenceMins / 5);
  const seed = stableHash(`${leg.trip.tripId}:${bucket}`);
  const roll = seed % 100;

  // ~50% on time, ~30% slight delay (+2–6m), ~20% delayed (+7–14m)
  let delayMins = 0;
  let statusKind: SimulatedLiveStatus['statusKind'] = 'on_time';
  let badgeText = 'On time';

  if (roll >= 50 && roll < 80) {
    delayMins = 2 + (seed % 5);
    statusKind = 'slight_delay';
    badgeText = `+${delayMins}m delay`;
  } else if (roll >= 80) {
    delayMins = 7 + (seed % 8);
    statusKind = 'delayed';
    badgeText = `+${delayMins}m delay`;
  }

  const pingSeed = stableHash(`${leg.trip.tripId}:ping:${referenceMins}`);
  const lastPingSecs = 8 + (pingSeed % 35);
  const adjustedEtaNextStopMins =
    liveEstimate.etaNextStopMins !== null
      ? liveEstimate.etaNextStopMins + delayMins
      : null;
  const adjustedAlightTime =
    delayMins > 0
      ? minutesToHHMM(toMinutes(leg.alightTime) + delayMins)
      : leg.alightTime;

  return {
    isActive: true,
    delayMins,
    statusKind,
    badgeText,
    lastPingSecs,
    adjustedEtaNextStopMins,
    adjustedAlightTime,
  };
}

export function exportJourneyToCsv(
  result: JourneySearchResult,
  stopMap: Record<string, StopNode> = DEFAULT_TRANSIT_INDEX.stopMap,
  routesMeta: Record<string, RouteMeta> = DEFAULT_TRANSIT_INDEX.dataset.routesMeta
): string {
  const rows: string[] = [
    'Priority,JourneyOption,Leg,RouteNumber,Corridor,TripID,StopOrder,StopName,District,ScheduledTime,Note',
  ];

  const addOptions = (label: string, options: JourneyOption[]) => {
    options.forEach((opt, optIdx) => {
      opt.legs.forEach((leg, legIdx) => {
        const corridor = routesMeta[leg.trip.routeNumber]?.corridor ?? '';
        leg.intermediateStops.forEach((stop, stopIdx) => {
          const isTransferHere =
            legIdx < opt.legs.length - 1 &&
            stopIdx === leg.intermediateStops.length - 1;
          const note = isTransferHere
            ? `Change to ${opt.legs[legIdx + 1].trip.routeNumber} (${opt.transferPoints[legIdx].waitMins} min wait)`
            : stopIdx === 0
              ? 'Board'
              : stopIdx === leg.intermediateStops.length - 1
                ? 'Alight'
                : 'Intermediate stop';
          const district = stopMap[stop.stopId]?.district ?? '';
          rows.push(
            [
              label,
              `Option ${optIdx + 1}`,
              `Leg ${legIdx + 1}`,
              leg.trip.routeNumber,
              `"${corridor}"`,
              leg.trip.tripId,
              stopIdx + 1,
              `"${getStopName(stop.stopId, stopMap)}"`,
              `"${district}"`,
              formatTime12h(stop.time),
              `"${note}"`,
            ].join(',')
          );
        });
      });
    });
  };

  if (result.directJourneys.length > 0) {
    addOptions('Priority 1 - Direct', result.directJourneys);
  }
  if (result.connectingJourneys.length > 0) {
    addOptions(
      result.directJourneys.length > 0
        ? 'Alternative - Connecting'
        : 'Priority 2 - Connecting',
      result.connectingJourneys
    );
  }

  return rows.join('\n');
}

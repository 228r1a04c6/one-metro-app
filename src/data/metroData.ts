export type LineId = 'red' | 'blue' | 'green';

export type StationFacility = 'railway' | 'bus' | 'airport';

export interface StationStop {
  name: string;
  stationNo: number; // Official station number printed on HMRL network map
  km: number; // Cumulative distance from line origin in km
  facilities?: StationFacility[];
  isTerminus?: boolean;
  isInterchange?: boolean;
  mapLabel?: string; // Optional map-specific label (e.g. Parade Ground on Blue Line)
}

export interface MetroLine {
  id: LineId;
  name: string;
  corridor: string;
  lengthKm: number;
  peakFrequencyMin: string;
  offPeakFrequencyMin: string;
  operatingHours: string;
  colorHex: string;
  badgeClass: string;
  dotClass: string;
  stations: string[];
  stops: StationStop[];
}

export interface FareSlab {
  maxKm: number;
  label: string;
  fareInr: number;
}

// Official Hyderabad Metro Rail (HMRL) revised fare slabs (effective May 24, 2025 – present)
export const HMRL_FARE_SLABS: FareSlab[] = [
  { maxKm: 2, label: 'Up to 2 km', fareInr: 11 },
  { maxKm: 4, label: '2 – 4 km', fareInr: 17 },
  { maxKm: 6, label: '4 – 6 km', fareInr: 28 },
  { maxKm: 9, label: '6 – 9 km', fareInr: 37 },
  { maxKm: 12, label: '9 – 12 km', fareInr: 47 },
  { maxKm: 15, label: '12 – 15 km', fareInr: 51 },
  { maxKm: 18, label: '15 – 18 km', fareInr: 56 },
  { maxKm: 21, label: '18 – 21 km', fareInr: 61 },
  { maxKm: 24, label: '21 – 24 km', fareInr: 65 },
  { maxKm: Infinity, label: 'Above 24 km', fareInr: 69 },
];

export function calculateFareFromKm(distanceKm: number): { fareInr: number; slabLabel: string } {
  const slab =
    HMRL_FARE_SLABS.find((s) => distanceKm <= s.maxKm) ??
    HMRL_FARE_SLABS[HMRL_FARE_SLABS.length - 1];
  return { fareInr: slab.fareInr, slabLabel: slab.label };
}

// Red Line: 1 Miyapur -> 27 L B Nagar (exact official map names, numbering & facilities)
const RED_STOPS: StationStop[] = [
  { name: 'Miyapur', stationNo: 1, km: 0.0, isTerminus: true, facilities: ['bus'] },
  { name: 'JNTU College', stationNo: 2, km: 1.8, facilities: ['airport'] },
  { name: 'KPHB Colony', stationNo: 3, km: 3.1 },
  { name: 'Kukatpally', stationNo: 4, km: 4.5 },
  { name: 'Dr. B. R. Ambedkar Balanagar', stationNo: 5, km: 5.9 },
  { name: 'Moosapet', stationNo: 6, km: 7.0 },
  { name: 'Bharat Nagar', stationNo: 7, km: 8.1, facilities: ['railway'] },
  { name: 'Erragadda', stationNo: 8, km: 9.3 },
  { name: 'ESI Hospital', stationNo: 9, km: 10.4 },
  { name: 'S.R. Nagar', stationNo: 10, km: 11.4 },
  { name: 'Ameerpet', stationNo: 11, km: 12.5, isInterchange: true },
  { name: 'Punjagutta', stationNo: 12, km: 13.6 },
  { name: 'Irrum Manzil', stationNo: 13, km: 14.8 },
  { name: 'Khairatabad', stationNo: 14, km: 16.0, facilities: ['railway'] },
  { name: 'Lakdi-ka-pul', stationNo: 15, km: 17.1, facilities: ['railway'] },
  { name: 'Assembly', stationNo: 16, km: 18.1 },
  { name: 'Nampally', stationNo: 17, km: 19.0, facilities: ['railway'] },
  { name: 'Gandhi Bhavan', stationNo: 18, km: 19.9 },
  { name: 'Osmania Medical College', stationNo: 19, km: 20.9 },
  { name: 'MG Bus Station', stationNo: 20, km: 22.0, isInterchange: true, facilities: ['bus'] },
  { name: 'Malakpet', stationNo: 21, km: 23.1, facilities: ['railway'] },
  { name: 'New Market', stationNo: 22, km: 24.2 },
  { name: 'Musarambagh', stationNo: 23, km: 25.2 },
  { name: 'Dilsukhnagar', stationNo: 24, km: 26.4 },
  { name: 'Chaitanyapuri', stationNo: 25, km: 27.4 },
  { name: 'Victoria Memorial', stationNo: 26, km: 28.3 },
  { name: 'L B Nagar', stationNo: 27, km: 29.2, isTerminus: true, facilities: ['airport', 'bus'] },
];

// Blue Line: 1 Nagole -> 23 Raidurg (stored Raidurg -> Nagole for West->East geometry, with official stationNo 1..23 from Nagole)
const BLUE_STOPS: StationStop[] = [
  { name: 'Raidurg', stationNo: 23, km: 0.0, isTerminus: true, facilities: ['airport'] },
  { name: 'HITEC City', stationNo: 22, km: 1.5, facilities: ['railway', 'airport'] },
  { name: 'Durgam Cheruvu', stationNo: 21, km: 2.7 },
  { name: 'Madhapur', stationNo: 20, km: 3.9 },
  { name: 'Peddamma Gudi', stationNo: 19, km: 5.0 },
  { name: 'Jubilee Hills Check Post', stationNo: 18, km: 6.1 },
  { name: 'Road No.5 Jubilee Hills', stationNo: 17, km: 7.2 },
  { name: 'Yusufguda', stationNo: 16, km: 8.3 },
  { name: 'Madhura Nagar', stationNo: 15, km: 9.4 },
  { name: 'Ameerpet', stationNo: 14, km: 10.5, isInterchange: true },
  { name: 'Begumpet', stationNo: 13, km: 12.0, facilities: ['railway', 'airport'] },
  { name: 'Prakash Nagar', stationNo: 12, km: 13.3 },
  { name: 'Rasoolpura', stationNo: 11, km: 14.5 },
  { name: 'Paradise', stationNo: 10, km: 15.7, facilities: ['airport'] },
  {
    name: 'JBS Parade Ground',
    mapLabel: 'Parade Ground',
    stationNo: 9,
    km: 17.0,
    isInterchange: true,
    facilities: ['bus'],
  },
  { name: 'Secunderabad East', stationNo: 8, km: 18.4, facilities: ['railway', 'bus'] },
  { name: 'Mettuguda', stationNo: 7, km: 20.1, facilities: ['railway'] },
  { name: 'Tarnaka', stationNo: 6, km: 21.5, facilities: ['airport'] },
  { name: 'Habsiguda', stationNo: 5, km: 22.8 },
  { name: 'NGRI', stationNo: 4, km: 24.0 },
  { name: 'Stadium', stationNo: 3, km: 25.0 },
  { name: 'Uppal', stationNo: 2, km: 26.0, facilities: ['airport'] },
  { name: 'Nagole', stationNo: 1, km: 27.0, isTerminus: true },
];

// Green Line: 1 JBS Parade Ground -> 9 MG Bus Station
const GREEN_STOPS: StationStop[] = [
  {
    name: 'JBS Parade Ground',
    stationNo: 1,
    km: 0.0,
    isTerminus: true,
    isInterchange: true,
    facilities: ['bus'],
  },
  { name: 'Secunderabad West', stationNo: 2, km: 1.4, facilities: ['railway', 'bus'] },
  { name: 'Gandhi Hospital', stationNo: 3, km: 2.6 },
  { name: 'Musheerabad', stationNo: 4, km: 3.8 },
  { name: 'RTC X Roads', stationNo: 5, km: 5.0 },
  { name: 'Chikkadpally', stationNo: 6, km: 6.1 },
  { name: 'Narayanguda', stationNo: 7, km: 7.3 },
  { name: 'Sultan Bazaar', stationNo: 8, km: 8.6 },
  {
    name: 'MG Bus Station',
    stationNo: 9,
    km: 10.0,
    isTerminus: true,
    isInterchange: true,
    facilities: ['bus'],
  },
];

export const METRO_LINES: MetroLine[] = [
  {
    id: 'red',
    name: 'Red Line',
    corridor: 'Corridor I · Miyapur – L B Nagar',
    lengthKm: 29.2,
    peakFrequencyMin: '4–5 min',
    offPeakFrequencyMin: '7–10 min',
    operatingHours: '06:00 AM – 11:30 PM',
    colorHex: '#ef4444',
    badgeClass: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
    dotClass: 'bg-red-500',
    stops: RED_STOPS,
    stations: RED_STOPS.map((s) => s.name),
  },
  {
    id: 'blue',
    name: 'Blue Line',
    corridor: 'Corridor III · Nagole – Raidurg',
    lengthKm: 27.0,
    peakFrequencyMin: '4–5 min',
    offPeakFrequencyMin: '7–10 min',
    operatingHours: '06:00 AM – 11:30 PM',
    colorHex: '#3b82f6',
    badgeClass: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    dotClass: 'bg-blue-500',
    stops: BLUE_STOPS,
    stations: BLUE_STOPS.map((s) => s.name),
  },
  {
    id: 'green',
    name: 'Green Line',
    corridor: 'Corridor II · JBS Parade Ground – MG Bus Station',
    lengthKm: 10.0,
    peakFrequencyMin: '12 min',
    offPeakFrequencyMin: '12 min',
    operatingHours: '06:00 AM – 11:00 PM',
    colorHex: '#22c55e',
    badgeClass: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
    dotClass: 'bg-green-500',
    stops: GREEN_STOPS,
    stations: GREEN_STOPS.map((s) => s.name),
  },
];

export const INTERCHANGES = new Set<string>([
  'Ameerpet',
  'MG Bus Station',
  'JBS Parade Ground',
]);

export const ALL_STATIONS: string[] = Array.from(
  new Set(METRO_LINES.flatMap((line) => line.stations))
).sort((a, b) => a.localeCompare(b));

export interface RouteSegment {
  line: MetroLine;
  stations: string[];
  distanceKm: number;
  durationMinutes: number;
  boardingStation: string;
  platformNumber: number;
  towardsTerminus: string;
  platformLevel?: string;
}

export interface RouteResult {
  path: string[];
  stops: number;
  distanceKm: number;
  estimatedMinutes: number;
  fareInr: number;
  fareSlabLabel: string;
  interchanges: string[];
  segments: RouteSegment[];
}

interface GraphEdge {
  neighbor: string;
  line: LineId;
  distanceKm: number;
}

interface GraphNode {
  station: string;
  line: LineId;
  edgeKm: number;
}

function getLineById(id: LineId): MetroLine {
  return METRO_LINES.find((l) => l.id === id)!;
}

function estimateSegmentMinutes(distanceKm: number, stationCount: number): number {
  const hops = Math.max(0, stationCount - 1);
  const intermediateStops = Math.max(0, hops - 1);
  const runMinutes = distanceKm * 1.65 + intermediateStops * 0.45;
  return Math.max(2, Math.round(runMinutes));
}

function getInterchangeMinutes(toLine: LineId, isPeakHour: boolean): number {
  const walkMinutes = 2;
  if (toLine === 'green') {
    return walkMinutes + 6;
  }
  return walkMinutes + (isPeakHour ? 2 : 4);
}

export function getBoardingPlatformInfo(
  line: MetroLine,
  boardingStation: string,
  alightingStation: string
): { platformNumber: number; towardsTerminus: string; platformLevel?: string } {
  const fromIdx = line.stations.indexOf(boardingStation);
  const toIdx = line.stations.indexOf(alightingStation);
  const forward = toIdx >= fromIdx;

  if (line.id === 'red') {
    const towardsTerminus = forward ? 'L B Nagar' : 'Miyapur';
    const platformNumber = forward ? 1 : 2;
    const platformLevel =
      boardingStation === 'Ameerpet' || boardingStation === 'MG Bus Station'
        ? 'Level 1 · Red Line'
        : undefined;
    return { platformNumber, towardsTerminus, platformLevel };
  }

  if (line.id === 'blue') {
    // BLUE_STOPS is ordered Raidurg (0) -> Nagole (22)
    const towardsTerminus = forward ? 'Nagole' : 'Raidurg';
    if (boardingStation === 'Ameerpet') {
      return {
        platformNumber: forward ? 3 : 4,
        towardsTerminus,
        platformLevel: 'Level 2 · Blue Line',
      };
    }
    if (boardingStation === 'JBS Parade Ground') {
      return {
        platformNumber: forward ? 2 : 1,
        towardsTerminus,
        platformLevel: 'Level 1 · Blue Line',
      };
    }
    return {
      platformNumber: forward ? 1 : 2,
      towardsTerminus,
    };
  }

  // Green Line: ordered JBS Parade Ground (0) -> MG Bus Station (8)
  const towardsTerminus = forward ? 'MG Bus Station' : 'JBS Parade Ground';
  if (boardingStation === 'JBS Parade Ground' && forward) {
    return {
      platformNumber: 3,
      towardsTerminus,
      platformLevel: 'Level 2 · Green Line',
    };
  }
  if (boardingStation === 'MG Bus Station' && !forward) {
    return {
      platformNumber: 3,
      towardsTerminus,
      platformLevel: 'Level 2 · Green Line',
    };
  }
  return {
    platformNumber: forward ? 1 : 2,
    towardsTerminus,
  };
}

export function findMetroRoute(
  from: string,
  to: string,
  isPeakHour = true
): RouteResult | null {
  if (!from || !to || from === to) return null;

  const adjacency = new Map<string, GraphEdge[]>();
  for (const line of METRO_LINES) {
    for (let i = 0; i < line.stops.length; i++) {
      const current = line.stops[i];
      if (!adjacency.has(current.name)) adjacency.set(current.name, []);
      if (i > 0) {
        const prev = line.stops[i - 1];
        adjacency.get(current.name)!.push({
          neighbor: prev.name,
          line: line.id,
          distanceKm: Number((current.km - prev.km).toFixed(2)),
        });
      }
      if (i < line.stops.length - 1) {
        const next = line.stops[i + 1];
        adjacency.get(current.name)!.push({
          neighbor: next.name,
          line: line.id,
          distanceKm: Number((next.km - current.km).toFixed(2)),
        });
      }
    }
  }

  interface QueueState {
    station: string;
    line: LineId | null;
    path: GraphNode[];
    totalKm: number;
    transfers: number;
    cost: number;
  }

  const queue: QueueState[] = [
    { station: from, line: null, path: [], totalKm: 0, transfers: 0, cost: 0 },
  ];
  const bestCost = new Map<string, number>();
  let bestResult: QueueState | null = null;

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const current = queue.shift()!;

    if (current.station === to) {
      bestResult = current;
      break;
    }

    const edges = adjacency.get(current.station) ?? [];
    for (const edge of edges) {
      const isTransfer = current.line !== null && current.line !== edge.line;
      const nextTransfers = current.transfers + (isTransfer ? 1 : 0);
      const nextKm = current.totalKm + edge.distanceKm;
      const nextCost = nextKm + nextTransfers * 2.5;
      const stateKey = `${edge.neighbor}:${edge.line}`;

      if (bestCost.has(stateKey) && bestCost.get(stateKey)! <= nextCost) {
        continue;
      }
      bestCost.set(stateKey, nextCost);

      queue.push({
        station: edge.neighbor,
        line: edge.line,
        path: [
          ...current.path,
          { station: edge.neighbor, line: edge.line, edgeKm: edge.distanceKm },
        ],
        totalKm: nextKm,
        transfers: nextTransfers,
        cost: nextCost,
      });
    }
  }

  if (!bestResult || bestResult.path.length === 0) return null;

  const firstLine = bestResult.path[0].line;
  const fullNodes: GraphNode[] = [
    { station: from, line: firstLine, edgeKm: 0 },
    ...bestResult.path,
  ];
  const path = fullNodes.map((n) => n.station);
  const stops = path.length - 1;
  const distanceKm = Number(bestResult.totalKm.toFixed(1));

  const rawSegments: { line: MetroLine; stations: string[]; distanceKm: number }[] = [];
  const interchanges: string[] = [];
  let transferMinutes = 0;

  for (let i = 0; i < fullNodes.length; i++) {
    const node = fullNodes[i];
    const lastSeg = rawSegments[rawSegments.length - 1];
    if (!lastSeg || lastSeg.line.id !== node.line) {
      if (lastSeg && i > 0) {
        const transferStation = fullNodes[i - 1].station;
        if (!interchanges.includes(transferStation)) {
          interchanges.push(transferStation);
          transferMinutes += getInterchangeMinutes(node.line, isPeakHour);
        }
        rawSegments.push({
          line: getLineById(node.line),
          stations: [transferStation, node.station],
          distanceKm: node.edgeKm,
        });
      } else {
        rawSegments.push({
          line: getLineById(node.line),
          stations: [node.station],
          distanceKm: 0,
        });
      }
    } else {
      lastSeg.stations.push(node.station);
      lastSeg.distanceKm += node.edgeKm;
    }
  }

  const segments: RouteSegment[] = rawSegments.map((seg) => {
    const segKm = Number(seg.distanceKm.toFixed(1));
    const boardingStation = seg.stations[0];
    const alightingStation = seg.stations[seg.stations.length - 1];
    const platformInfo = getBoardingPlatformInfo(
      seg.line,
      boardingStation,
      alightingStation
    );
    return {
      line: seg.line,
      stations: seg.stations,
      distanceKm: segKm,
      durationMinutes: estimateSegmentMinutes(segKm, seg.stations.length),
      boardingStation,
      platformNumber: platformInfo.platformNumber,
      towardsTerminus: platformInfo.towardsTerminus,
      platformLevel: platformInfo.platformLevel,
    };
  });

  const rideMinutes = segments.reduce((sum, s) => sum + s.durationMinutes, 0);
  const estimatedMinutes = rideMinutes + transferMinutes;
  const { fareInr, slabLabel } = calculateFareFromKm(distanceKm);

  return {
    path,
    stops,
    distanceKm,
    estimatedMinutes,
    fareInr,
    fareSlabLabel: slabLabel,
    interchanges,
    segments,
  };
}

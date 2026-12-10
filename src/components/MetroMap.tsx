import React, { useEffect, useMemo, useState } from 'react';
import {
  Accessibility,
  Bus,
  Car,
  Clock,
  Expand,
  Landmark,
  MapPin,
  Plane,
  Route as RouteIcon,
  Search,
  Train,
  TrainFront,
  X,
} from 'lucide-react';
import {
  INTERCHANGES,
  LineId,
  METRO_LINES,
  StationFacility,
  StationStop,
} from '@/data/metroData';
import {
  AppLanguage,
  LANGUAGE_LABELS,
  STATION_META,
  getLocalizedStationName,
} from '@/data/metroDetails';
import {
  LOCAL_METRO_MAP_ASSET,
  resolveMetroMapAssetUrl,
} from '@/services/storageService';
import { useMetro } from '@/contexts/MetroContext';

interface MapCoord {
  x: number;
  y: number;
  labelX: number;
  labelY: number;
  anchor: 'start' | 'end' | 'middle';
  rotate?: number;
}

const RED_COORDS: Record<number, MapCoord> = {
  1: { x: 115, y: 58, labelX: 115, labelY: 32, anchor: 'middle' },
  2: { x: 175, y: 86, labelX: 192, labelY: 82, anchor: 'start' },
  3: { x: 222, y: 118, labelX: 239, labelY: 114, anchor: 'start' },
  4: { x: 268, y: 150, labelX: 285, labelY: 146, anchor: 'start' },
  5: { x: 314, y: 182, labelX: 331, labelY: 178, anchor: 'start' },
  6: { x: 360, y: 214, labelX: 377, labelY: 210, anchor: 'start' },
  7: { x: 406, y: 246, labelX: 423, labelY: 242, anchor: 'start' },
  8: { x: 452, y: 278, labelX: 469, labelY: 274, anchor: 'start' },
  9: { x: 498, y: 310, labelX: 515, labelY: 306, anchor: 'start' },
  10: { x: 540, y: 344, labelX: 557, labelY: 340, anchor: 'start' },
  11: { x: 555, y: 395, labelX: 527, labelY: 422, anchor: 'end' },
  12: { x: 555, y: 448, labelX: 538, labelY: 452, anchor: 'end' },
  13: { x: 555, y: 490, labelX: 538, labelY: 494, anchor: 'end' },
  14: { x: 585, y: 530, labelX: 568, labelY: 534, anchor: 'end' },
  15: { x: 615, y: 570, labelX: 598, labelY: 574, anchor: 'end' },
  16: { x: 645, y: 610, labelX: 628, labelY: 614, anchor: 'end' },
  17: { x: 675, y: 650, labelX: 658, labelY: 654, anchor: 'end' },
  18: { x: 705, y: 690, labelX: 688, labelY: 694, anchor: 'end' },
  19: { x: 745, y: 745, labelX: 735, labelY: 774, anchor: 'end' },
  20: { x: 895, y: 745, labelX: 870, labelY: 782, anchor: 'middle' },
  21: { x: 952, y: 745, labelX: 952, labelY: 722, anchor: 'middle' },
  22: { x: 1008, y: 745, labelX: 1008, labelY: 774, anchor: 'middle' },
  23: { x: 1064, y: 745, labelX: 1064, labelY: 722, anchor: 'middle' },
  24: { x: 1120, y: 745, labelX: 1120, labelY: 774, anchor: 'middle' },
  25: { x: 1176, y: 745, labelX: 1176, labelY: 722, anchor: 'middle' },
  26: { x: 1214, y: 800, labelX: 1196, labelY: 804, anchor: 'end' },
  27: { x: 1214, y: 862, labelX: 1192, labelY: 866, anchor: 'end' },
};

const BLUE_COORDS: Record<number, MapCoord> = {
  23: { x: 65, y: 215, labelX: 65, labelY: 188, anchor: 'middle' },
  22: { x: 102, y: 252, labelX: 84, labelY: 256, anchor: 'end' },
  21: { x: 132, y: 288, labelX: 114, labelY: 292, anchor: 'end' },
  20: { x: 162, y: 324, labelX: 144, labelY: 328, anchor: 'end' },
  19: { x: 192, y: 360, labelX: 174, labelY: 364, anchor: 'end' },
  18: { x: 225, y: 395, labelX: 222, labelY: 418, anchor: 'end', rotate: -38 },
  17: { x: 292, y: 395, labelX: 289, labelY: 418, anchor: 'end', rotate: -38 },
  16: { x: 359, y: 395, labelX: 356, labelY: 418, anchor: 'end', rotate: -38 },
  15: { x: 426, y: 395, labelX: 423, labelY: 418, anchor: 'end', rotate: -38 },
  14: { x: 500, y: 395, labelX: 527, labelY: 422, anchor: 'end' },
  13: { x: 610, y: 395, labelX: 614, labelY: 374, anchor: 'start', rotate: -38 },
  12: { x: 670, y: 395, labelX: 674, labelY: 374, anchor: 'start', rotate: -38 },
  11: { x: 730, y: 395, labelX: 734, labelY: 374, anchor: 'start', rotate: -38 },
  10: { x: 790, y: 395, labelX: 794, labelY: 374, anchor: 'start', rotate: -38 },
  9: { x: 895, y: 395, labelX: 870, labelY: 358, anchor: 'middle' },
  8: { x: 955, y: 395, labelX: 959, labelY: 374, anchor: 'start', rotate: -38 },
  7: { x: 1015, y: 395, labelX: 1019, labelY: 374, anchor: 'start', rotate: -38 },
  6: { x: 1075, y: 395, labelX: 1079, labelY: 374, anchor: 'start', rotate: -38 },
  5: { x: 1112, y: 432, labelX: 1130, labelY: 436, anchor: 'start' },
  4: { x: 1142, y: 468, labelX: 1160, labelY: 472, anchor: 'start' },
  3: { x: 1172, y: 504, labelX: 1190, labelY: 508, anchor: 'start' },
  2: { x: 1202, y: 540, labelX: 1220, labelY: 544, anchor: 'start' },
  1: { x: 1225, y: 582, labelX: 1225, labelY: 612, anchor: 'middle' },
};

const GREEN_COORDS: Record<number, MapCoord> = {
  1: { x: 845, y: 395, labelX: 870, labelY: 358, anchor: 'middle' },
  2: { x: 870, y: 440, labelX: 888, labelY: 444, anchor: 'start' },
  3: { x: 870, y: 483, labelX: 888, labelY: 487, anchor: 'start' },
  4: { x: 870, y: 526, labelX: 888, labelY: 530, anchor: 'start' },
  5: { x: 870, y: 569, labelX: 888, labelY: 573, anchor: 'start' },
  6: { x: 870, y: 612, labelX: 888, labelY: 616, anchor: 'start' },
  7: { x: 870, y: 655, labelX: 888, labelY: 659, anchor: 'start' },
  8: { x: 870, y: 698, labelX: 888, labelY: 702, anchor: 'start' },
  9: { x: 845, y: 745, labelX: 870, labelY: 782, anchor: 'middle' },
};

function getCoord(lineId: LineId, stationNo: number): MapCoord {
  if (lineId === 'red') return RED_COORDS[stationNo];
  if (lineId === 'blue') return BLUE_COORDS[stationNo];
  return GREEN_COORDS[stationNo];
}

const FACILITY_META: Record<
  StationFacility,
  { label: string; badgeClass: string; Icon: React.FC<{ className?: string }> }
> = {
  railway: {
    label: 'Railway / MMTS',
    badgeClass: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    Icon: TrainFront,
  },
  bus: {
    label: 'Bus Station',
    badgeClass: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300',
    Icon: Bus,
  },
  airport: {
    label: 'Airport Shuttle',
    badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
    Icon: Plane,
  },
};

const MetroMap: React.FC = () => {
  const {
    fromStation,
    toStation,
    activeRoute,
    highlightRouteOnMap,
    setHighlightRouteOnMap,
    language,
    setLanguage,
    liveStatus,
  } = useMetro();

  const [selectedLine, setSelectedLine] = useState<'all' | LineId>('all');
  const [selectedStation, setSelectedStation] = useState<string>('Ameerpet');
  const [viewMode, setViewMode] = useState<'interactive' | 'official'>('interactive');
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [officialMapUrl, setOfficialMapUrl] = useState<string>(LOCAL_METRO_MAP_ASSET);

  useEffect(() => {
    let active = true;
    resolveMetroMapAssetUrl().then(({ url }) => {
      if (active) setOfficialMapUrl(url);
    });
    return () => {
      active = false;
    };
  }, []);

  const routeStationSet = useMemo(() => {
    if (!highlightRouteOnMap || !activeRoute) return null;
    return new Set(activeRoute.path);
  }, [highlightRouteOnMap, activeRoute]);

  const selectedDetails = useMemo(() => {
    const entries: { line: (typeof METRO_LINES)[number]; stop: StationStop }[] = [];
    for (const line of METRO_LINES) {
      const stop = line.stops.find((s) => s.name === selectedStation);
      if (stop) entries.push({ line, stop });
    }
    const facilities = Array.from(
      new Set(entries.flatMap((e) => e.stop.facilities ?? []))
    );
    const meta = STATION_META[selectedStation];
    return { entries, facilities, meta };
  }, [selectedStation]);

  const visibleStops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const linesToShow =
      selectedLine === 'all'
        ? METRO_LINES
        : METRO_LINES.filter((l) => l.id === selectedLine);

    return linesToShow.map((line) => ({
      line,
      stops: line.stops.filter((s) => {
        if (!q) return true;
        const localized = getLocalizedStationName(s.name, language).toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          localized.includes(q) ||
          (s.mapLabel && s.mapLabel.toLowerCase().includes(q)) ||
          String(s.stationNo) === q
        );
      }),
    }));
  }, [selectedLine, searchQuery, language]);

  const activeLineObj =
    selectedLine === 'all'
      ? null
      : METRO_LINES.find((l) => l.id === selectedLine) ?? null;

  const renderInteractiveSvg = (compact: boolean) => {
    const redLine = METRO_LINES[0];
    const blueLine = METRO_LINES[1];
    const greenLine = METRO_LINES[2];

    const buildPolylinePoints = (lineId: LineId, stops: StationStop[]) =>
      stops
        .map((s) => {
          const c = getCoord(lineId, s.stationNo);
          return `${c.x},${c.y}`;
        })
        .join(' ');

    const isLineDimmed = (lineId: LineId) => {
      if (selectedLine !== 'all' && selectedLine !== lineId) return true;
      if (routeStationSet && activeRoute) {
        return !activeRoute.segments.some((seg) => seg.line.id === lineId);
      }
      return false;
    };

    // Build exact glowing polyline points for highlighted planned route segments
    const highlightedSegmentPolylines =
      highlightRouteOnMap && activeRoute
        ? activeRoute.segments.map((seg, idx) => {
            const pts = seg.stations
              .map((stName) => {
                const stop = seg.line.stops.find((s) => s.name === stName);
                if (!stop) return null;
                const c = getCoord(seg.line.id, stop.stationNo);
                return `${c.x},${c.y}`;
              })
              .filter(Boolean)
              .join(' ');
            return { key: `${seg.line.id}-${idx}`, color: seg.line.colorHex, pts };
          })
        : [];

    return (
      <svg
        viewBox="0 0 1280 910"
        className={compact ? 'w-full h-auto' : 'w-full h-full max-h-[80vh]'}
        role="img"
        aria-label="Hyderabad Metro Rail Full Network Map with all 56 stations"
      >
        {/* Base Corridor Lines */}
        <polyline
          points={buildPolylinePoints('red', redLine.stops)}
          fill="none"
          stroke="#ef4444"
          strokeWidth={10}
          strokeLinejoin="round"
          strokeLinecap="round"
          opacity={isLineDimmed('red') ? 0.2 : 1}
        />
        <polyline
          points={buildPolylinePoints('blue', blueLine.stops)}
          fill="none"
          stroke="#2563eb"
          strokeWidth={10}
          strokeLinejoin="round"
          strokeLinecap="round"
          opacity={isLineDimmed('blue') ? 0.2 : 1}
        />
        <polyline
          points={buildPolylinePoints('green', greenLine.stops)}
          fill="none"
          stroke="#16a34a"
          strokeWidth={10}
          strokeLinejoin="round"
          strokeLinecap="round"
          opacity={isLineDimmed('green') ? 0.2 : 1}
        />

        {/* Highlighted Planned Route Overlay */}
        {highlightedSegmentPolylines.map((seg) => (
          <g key={seg.key}>
            <polyline
              points={seg.pts}
              fill="none"
              stroke="#fbbf24"
              strokeWidth={18}
              strokeLinejoin="round"
              strokeLinecap="round"
              opacity={0.45}
            />
            <polyline
              points={seg.pts}
              fill="none"
              stroke={seg.color}
              strokeWidth={10}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </g>
        ))}

        {/* Interchange Connectors */}
        <g onClick={() => setSelectedStation('Ameerpet')} className="cursor-pointer">
          <rect
            x="484"
            y="379"
            width="87"
            height="32"
            rx="16"
            fill="#ffffff"
            stroke="#111827"
            strokeWidth="4"
          />
        </g>

        <g
          onClick={() => setSelectedStation('JBS Parade Ground')}
          className="cursor-pointer"
        >
          <rect
            x="829"
            y="379"
            width="82"
            height="32"
            rx="16"
            fill="#ffffff"
            stroke="#16a34a"
            strokeWidth="4"
          />
        </g>

        <g onClick={() => setSelectedStation('MG Bus Station')} className="cursor-pointer">
          <rect
            x="829"
            y="729"
            width="82"
            height="32"
            rx="16"
            fill="#ffffff"
            stroke="#16a34a"
            strokeWidth="4"
          />
        </g>

        {/* Render ALL 56 unique stations (59 line stops) */}
        {METRO_LINES.map((line) =>
          line.stops.map((stop) => {
            const coord = getCoord(line.id, stop.stationNo);
            const isSelected = selectedStation === stop.name;
            const onActiveRoute = routeStationSet ? routeStationSet.has(stop.name) : false;
            const isOrigin = highlightRouteOnMap && activeRoute && stop.name === fromStation;
            const isDest = highlightRouteOnMap && activeRoute && stop.name === toStation;
            const dimmed =
              (selectedLine !== 'all' && selectedLine !== line.id) ||
              (routeStationSet !== null && !onActiveRoute);

            const skipDuplicateInterchangeLabel =
              (line.id === 'blue' && stop.name === 'Ameerpet') ||
              (line.id === 'green' && stop.name === 'JBS Parade Ground') ||
              (line.id === 'green' && stop.name === 'MG Bus Station');

            const labelText = getLocalizedStationName(stop.name, language);

            return (
              <g
                key={`${line.id}-${stop.stationNo}`}
                onClick={() => setSelectedStation(stop.name)}
                className="cursor-pointer"
                opacity={dimmed ? 0.28 : 1}
              >
                {stop.isTerminus && (
                  <circle
                    cx={coord.x}
                    cy={coord.y}
                    r={16}
                    fill="none"
                    stroke="#111827"
                    strokeWidth={3.5}
                  />
                )}

                {(isOrigin || isDest) && (
                  <circle
                    cx={coord.x}
                    cy={coord.y}
                    r={19}
                    fill="none"
                    stroke={isOrigin ? '#10b981' : '#f59e0b'}
                    strokeWidth={4}
                  />
                )}

                <circle
                  cx={coord.x}
                  cy={coord.y}
                  r={11.5}
                  fill={
                    isSelected
                      ? '#f59e0b'
                      : isOrigin
                      ? '#10b981'
                      : isDest
                      ? '#f59e0b'
                      : onActiveRoute
                      ? '#fef3c7'
                      : '#ffffff'
                  }
                  stroke={line.colorHex}
                  strokeWidth={onActiveRoute ? 3.5 : 3}
                />
                <text
                  x={coord.x}
                  y={coord.y + 3.5}
                  textAnchor="middle"
                  className="fill-gray-900 text-[9.5px] font-bold select-none pointer-events-none"
                >
                  {stop.stationNo}
                </text>

                {!skipDuplicateInterchangeLabel && (
                  <text
                    x={coord.labelX}
                    y={coord.labelY}
                    textAnchor={coord.anchor}
                    transform={
                      coord.rotate
                        ? `rotate(${coord.rotate} ${coord.labelX} ${coord.labelY})`
                        : undefined
                    }
                    className={`text-[11px] select-none ${
                      isSelected || isOrigin || isDest
                        ? 'fill-amber-600 dark:fill-amber-400 font-bold'
                        : onActiveRoute || stop.isInterchange || stop.isTerminus
                        ? 'fill-gray-900 dark:fill-white font-bold'
                        : 'fill-gray-800 dark:fill-gray-200 font-medium'
                    }`}
                  >
                    {labelText}
                  </text>
                )}
              </g>
            );
          })
        )}

        {/* Map Legend Strip */}
        <g transform="translate(24, 795)">
          <rect
            x="0"
            y="0"
            width="540"
            height="92"
            rx="14"
            fill="currentColor"
            className="text-white/90 dark:text-gray-900/90"
            stroke="#cbd5e1"
            strokeWidth="1.5"
          />
          <text
            x="16"
            y="24"
            className="fill-gray-900 dark:fill-white text-[13px] font-bold"
          >
            Hyderabad Metro Network · 3 Corridors · 56 Stations (69 km)
          </text>
          <circle cx="24" cy="48" r="7" fill="#ef4444" />
          <text x="38" y="52" className="fill-gray-700 dark:fill-gray-200 text-[11px] font-medium">
            Red: Miyapur – L B Nagar (27)
          </text>
          <circle cx="220" cy="48" r="7" fill="#2563eb" />
          <text x="234" y="52" className="fill-gray-700 dark:fill-gray-200 text-[11px] font-medium">
            Blue: Nagole – Raidurg (23)
          </text>
          <circle cx="24" cy="73" r="7" fill="#16a34a" />
          <text x="38" y="77" className="fill-gray-700 dark:fill-gray-200 text-[11px] font-medium">
            Green: JBS Parade Ground – MGBS (9)
          </text>
          <circle cx="348" cy="73" r="7" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2.5" />
          <text x="362" y="77" className="fill-gray-700 dark:fill-gray-200 text-[11px] font-medium">
            Planned Route Highlight
          </text>
        </g>
      </svg>
    );
  };

  return (
    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400">
            <Train className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Live Metro Network
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              All 56 stations · Corridors, amenities &amp; live headways
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Language Switcher */}
          <div className="inline-flex rounded-xl bg-gray-100 dark:bg-gray-900/60 p-0.5 border border-gray-200 dark:border-gray-700 text-[11px]">
            {(Object.keys(LANGUAGE_LABELS) as AppLanguage[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLanguage(lang)}
                className={`px-2 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                  language === lang
                    ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                {LANGUAGE_LABELS[lang]}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-xl bg-gray-100 dark:bg-gray-900/60 p-0.5 border border-gray-200 dark:border-gray-700 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('interactive')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                viewMode === 'interactive'
                  ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              Interactive
            </button>
            <button
              type="button"
              onClick={() => setViewMode('official')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                viewMode === 'official'
                  ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              Official Map
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsExpanded(true)}
            aria-label="Expand metro map"
            className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900/60 text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
          >
            <Expand className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Live Time-of-Day Headway Bar */}
      <div className="mb-3 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-200/70 dark:border-gray-700/70 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${
              !liveStatus.isOperating
                ? 'bg-red-500'
                : liveStatus.closingSoon
                ? 'bg-amber-500 animate-pulse'
                : 'bg-emerald-500 animate-pulse'
            }`}
          />
          <span className="font-semibold text-gray-800 dark:text-gray-200">
            {liveStatus.periodLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-gray-600 dark:text-gray-300">
          {liveStatus.isOperating ? (
            <>
              <span>
                <strong className="text-red-600 dark:text-red-400">Red</strong> in ~
                {liveStatus.nextTrainMin.red}m
              </span>
              <span>
                <strong className="text-blue-600 dark:text-blue-400">Blue</strong> in ~
                {liveStatus.nextTrainMin.blue}m
              </span>
              <span>
                <strong className="text-green-600 dark:text-green-400">Green</strong>{' '}
                {liveStatus.nextTrainMin.green > 0
                  ? `in ~${liveStatus.nextTrainMin.green}m`
                  : 'Closed'}
              </span>
            </>
          ) : (
            <span className="text-amber-600 dark:text-amber-400">
              First trains depart 06:00 AM
            </span>
          )}
        </div>
      </div>

      {/* Route Highlight Toggle Bar */}
      {activeRoute && viewMode === 'interactive' && (
        <div className="mb-2 flex items-center justify-between gap-2 text-xs">
          <span className="text-gray-600 dark:text-gray-300 truncate">
            Active route: <strong>{fromStation}</strong> → <strong>{toStation}</strong> (
            {activeRoute.stops} stops)
          </span>
          <button
            type="button"
            onClick={() => setHighlightRouteOnMap(!highlightRouteOnMap)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer shrink-0 ${
              highlightRouteOnMap
                ? 'bg-amber-50 dark:bg-amber-900/30 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300'
                : 'bg-gray-50 dark:bg-gray-900/40 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'
            }`}
          >
            <RouteIcon className="w-3 h-3" />
            {highlightRouteOnMap ? 'Route Highlighted' : 'Highlight Route'}
          </button>
        </div>
      )}

      {/* Map Viewport */}
      <div className="mb-4 rounded-xl bg-slate-50 dark:bg-gray-900/60 border border-gray-200/80 dark:border-gray-700/80 p-2 overflow-x-auto">
        {viewMode === 'interactive' ? (
          <div className="min-w-[680px] lg:min-w-0">
            {renderInteractiveSvg(true)}
          </div>
        ) : (
          <img
            src={officialMapUrl}
            alt="Official Hyderabad Metro Rail Network Map"
            className="w-full h-auto rounded-lg object-contain"
          />
        )}
      </div>

      {/* Selected Station Card with Multilingual Name & Amenities */}
      <div className="mb-4 p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800/50 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wide">
              Selected Station
            </div>
            <div className="text-base font-bold text-gray-900 dark:text-white flex flex-wrap items-center gap-2">
              {getLocalizedStationName(selectedStation, language)}
              {language !== 'en' && (
                <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                  ({selectedStation})
                </span>
              )}
              {INTERCHANGES.has(selectedStation) && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                  <MapPin className="w-3 h-3" />
                  Interchange
                </span>
              )}
            </div>
            {selectedDetails.meta && language === 'en' && (
              <div className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                {selectedDetails.meta.te} · {selectedDetails.meta.hi} · {selectedDetails.meta.ur}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {selectedDetails.entries.map(({ line, stop }) => (
              <span
                key={line.id}
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg ${line.badgeClass}`}
              >
                <span className={`w-2 h-2 rounded-full ${line.dotClass}`} />
                {line.name} #{stop.stationNo} · {stop.km.toFixed(1)} km
              </span>
            ))}
          </div>
        </div>

        {/* Station Amenities & Platforms */}
        {selectedDetails.meta && (
          <div className="text-xs text-gray-600 dark:text-gray-300 space-y-1 pt-1 border-t border-blue-200/60 dark:border-blue-800/40">
            <div className="flex items-center gap-1.5">
              <Landmark className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>{selectedDetails.meta.landmark}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="px-2 py-0.5 rounded-md bg-white/80 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 font-medium">
                {selectedDetails.meta.platforms}
              </span>
              {selectedDetails.meta.parking && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 font-medium">
                  <Car className="w-3 h-3" />
                  Parking
                </span>
              )}
              {selectedDetails.meta.elevator && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300 font-medium">
                  <Accessibility className="w-3 h-3" />
                  Lift &amp; Escalator
                </span>
              )}
              {selectedDetails.facilities.map((facility) => {
                const meta = FACILITY_META[facility];
                const Icon = meta.Icon;
                return (
                  <span
                    key={facility}
                    className={`inline-flex items-center gap-1 font-medium px-2 py-0.5 rounded-md ${meta.badgeClass}`}
                  >
                    <Icon className="w-3 h-3" />
                    {meta.label}
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Line Tabs + Search */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedLine('all')}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
              selectedLine === 'all'
                ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 border-transparent'
                : 'bg-gray-50 dark:bg-gray-900/40 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700'
            }`}
          >
            All Lines (56)
          </button>
          {METRO_LINES.map((line) => {
            const active = line.id === selectedLine;
            return (
              <button
                key={line.id}
                type="button"
                onClick={() => {
                  setSelectedLine(line.id);
                  setSelectedStation(line.stations[0]);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? `${line.badgeClass} border-current`
                    : 'bg-gray-50 dark:bg-gray-900/40 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700/60'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${line.dotClass}`} />
                {line.name} ({line.stations.length})
              </button>
            );
          })}
        </div>

        <div className="relative flex-1 min-w-[160px] max-w-[220px]">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter stations..."
            aria-label="Filter metro stations"
            className="w-full pl-8 pr-2.5 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900/60 text-xs text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {activeLineObj && (
        <div className="mb-3 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-200/70 dark:border-gray-700/70 text-xs text-gray-600 dark:text-gray-300 flex flex-wrap items-center justify-between gap-2">
          <span className="font-medium text-gray-800 dark:text-gray-100">
            {activeLineObj.corridor} · {activeLineObj.lengthKm} km
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400">
            <Clock className="w-3 h-3" />
            {activeLineObj.operatingHours} · {liveStatus.frequencyLabel[activeLineObj.id]}
          </span>
        </div>
      )}

      {/* Full Station Directory — All Stations Visible */}
      <div className="space-y-4">
        {visibleStops.map(({ line, stops }) => (
          <div key={line.id}>
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 dark:text-gray-200">
                <span className={`w-2.5 h-2.5 rounded-full ${line.dotClass}`} />
                {line.name} — {line.corridor}
              </span>
              <span className="text-[11px] text-gray-400">{stops.length} stations</span>
            </div>

            {stops.length === 0 ? (
              <p className="text-xs text-gray-400 italic">No matching stations on {line.name}.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {stops.map((stop) => {
                  const isInterchange = INTERCHANGES.has(stop.name);
                  const isSelected = selectedStation === stop.name;
                  const displayName =
                    stop.mapLabel && language === 'en'
                      ? `${stop.mapLabel} (JBS)`
                      : getLocalizedStationName(stop.name, language);
                  return (
                    <button
                      key={`${line.id}-${stop.stationNo}`}
                      type="button"
                      onClick={() => setSelectedStation(stop.name)}
                      className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-xs transition-colors cursor-pointer border ${
                        isSelected
                          ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300 font-semibold'
                          : 'bg-white/60 dark:bg-gray-900/40 border-gray-200/60 dark:border-gray-700/60 hover:bg-gray-50 dark:hover:bg-gray-700/40 text-gray-700 dark:text-gray-200'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 text-white"
                          style={{ backgroundColor: line.colorHex }}
                        >
                          {stop.stationNo}
                        </span>
                        <span className="truncate">{displayName}</span>
                      </span>
                      <span className="flex items-center gap-1 shrink-0 ml-1">
                        {stop.facilities?.map((f) => {
                          const Icon = FACILITY_META[f].Icon;
                          return (
                            <Icon
                              key={f}
                              className="w-3 h-3 text-gray-400 dark:text-gray-500"
                            />
                          );
                        })}
                        {isInterchange && (
                          <span className="w-2 h-2 rounded-full bg-amber-500" title="Interchange" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Expanded Fullscreen Modal */}
      {isExpanded && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Expanded Hyderabad Metro Network Map"
        >
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <h3 className="text-base font-bold text-gray-900 dark:text-white">
                  Hyderabad Metro Rail — Complete Network Map
                </h3>
                <div className="inline-flex rounded-lg bg-gray-100 dark:bg-gray-800 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setViewMode('interactive')}
                    className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                      viewMode === 'interactive'
                        ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400'
                        : 'text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    Interactive
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('official')}
                    className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                      viewMode === 'official'
                        ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400'
                        : 'text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    Official Map
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsExpanded(false)}
                aria-label="Close expanded map"
                className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-auto flex-1 bg-slate-50 dark:bg-gray-950">
              {viewMode === 'interactive' ? (
                renderInteractiveSvg(false)
              ) : (
                <img
                  src={officialMapUrl}
                  alt="Official Hyderabad Metro Rail Network Map"
                  className="w-full h-auto mx-auto rounded-lg"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MetroMap;

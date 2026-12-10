import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Bookmark,
  Clock,
  IndianRupee,
  LocateFixed,
  Navigation,
  Ruler,
  Route,
  TrainFront,
  Trash2,
} from 'lucide-react';
import { ALL_STATIONS, HMRL_FARE_SLABS } from '@/data/metroData';
import { getLocalizedStationName } from '@/data/metroDetails';
import { useFirebase } from '@/contexts/FirebaseContext';
import { useMetro } from '@/contexts/MetroContext';
import {
  FirestoreSavedRoute,
  deleteSavedRoute,
  saveUserRoute,
  subscribeToSavedRoutes,
} from '@/services/firestoreService';

const RoutePlanner: React.FC = () => {
  const { user, authReady } = useFirebase();
  const uid = user?.uid;

  const {
    fromStation,
    toStation,
    setFromStation,
    setToStation,
    swapStations,
    isPeakHour,
    setIsPeakHour,
    activeRoute: route,
    language,
    liveStatus,
    nearestStation,
    locatingNearest,
    geoError,
    locateNearestStation,
  } = useMetro();

  const [showFareChart, setShowFareChart] = useState<boolean>(false);
  const [savedRoutes, setSavedRoutes] = useState<FirestoreSavedRoute[]>([]);
  const [savingRoute, setSavingRoute] = useState<boolean>(false);

  useEffect(() => {
    if (!authReady || !uid) {
      setSavedRoutes([]);
      return;
    }
    return subscribeToSavedRoutes(uid, setSavedRoutes);
  }, [authReady, uid]);

  const handleSaveRoute = async () => {
    if (!uid || !route) return;
    setSavingRoute(true);
    try {
      await saveUserRoute(uid, {
        fromStation,
        toStation,
        distanceKm: route.distanceKm,
        estimatedMinutes: route.estimatedMinutes,
        fareInr: route.fareInr,
        isPeakHour,
      });
    } finally {
      setSavingRoute(false);
    }
  };

  return (
    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-cyan-100 dark:bg-cyan-900/40 text-cyan-600 dark:text-cyan-400">
            <Navigation className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Route Planner
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {liveStatus.periodLabel} · Highlights live on map
            </p>
          </div>
        </div>

        {/* Peak / Off-Peak Toggle */}
        <div className="inline-flex rounded-xl bg-gray-100 dark:bg-gray-900/60 p-0.5 border border-gray-200 dark:border-gray-700 text-xs">
          <button
            type="button"
            onClick={() => setIsPeakHour(true)}
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
              isPeakHour
                ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-xs'
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            Peak
          </button>
          <button
            type="button"
            onClick={() => setIsPeakHour(false)}
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
              !isPeakHour
                ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-xs'
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            Off-Peak
          </button>
        </div>
      </div>

      {/* Station Selectors */}
      <div className="space-y-3">
        <div>
          <div className="flex items-center justify-between mb-1">
            <label
              htmlFor="from-station"
              className="block text-xs font-medium text-gray-600 dark:text-gray-300"
            >
              From Station
            </label>
            <button
              type="button"
              disabled={locatingNearest}
              onClick={() => locateNearestStation(true)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer disabled:opacity-50"
            >
              <LocateFixed className="w-3 h-3" />
              {locatingNearest ? 'Locating...' : 'Use Nearest Station'}
            </button>
          </div>
          <select
            id="from-station"
            value={fromStation}
            onChange={(e) => setFromStation(e.target.value)}
            className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900/70 px-3 py-2.5 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {ALL_STATIONS.map((station) => (
              <option key={station} value={station}>
                {language === 'en'
                  ? station
                  : `${getLocalizedStationName(station, language)} (${station})`}
              </option>
            ))}
          </select>
          {nearestStation && (
            <p className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400">
              Nearest: <strong>{nearestStation.name}</strong> ({nearestStation.distanceKm} km · ~
              {nearestStation.walkMinutes} min walk)
            </p>
          )}
          {geoError && (
            <p className="mt-1 text-[11px] text-amber-600 dark:text-amber-400">{geoError}</p>
          )}
        </div>

        <div className="flex justify-center gap-2">
          <button
            type="button"
            onClick={swapStations}
            aria-label="Swap origin and destination"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            Swap Stations
          </button>

          {uid && route && (
            <button
              type="button"
              disabled={savingRoute}
              onClick={handleSaveRoute}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium text-cyan-700 dark:text-cyan-300 bg-cyan-50 dark:bg-cyan-900/30 hover:bg-cyan-100 dark:hover:bg-cyan-900/50 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Bookmark className="w-3.5 h-3.5" />
              {savingRoute ? 'Saving...' : 'Save Route'}
            </button>
          )}
        </div>

        <div>
          <label
            htmlFor="to-station"
            className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1"
          >
            To Station
          </label>
          <select
            id="to-station"
            value={toStation}
            onChange={(e) => setToStation(e.target.value)}
            className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900/70 px-3 py-2.5 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {ALL_STATIONS.map((station) => (
              <option key={station} value={station}>
                {language === 'en'
                  ? station
                  : `${getLocalizedStationName(station, language)} (${station})`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Route Summary */}
      {fromStation === toStation ? (
        <div className="mt-4 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 text-sm text-amber-800 dark:text-amber-200">
          Select two different stations to calculate your metro route.
        </div>
      ) : route ? (
        <div className="mt-5 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-xl bg-gray-50 dark:bg-gray-900/50 p-3 border border-gray-200/70 dark:border-gray-700/70">
              <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                <Clock className="w-3.5 h-3.5" />
                Duration
              </div>
              <div className="text-lg font-bold text-gray-900 dark:text-white mt-0.5">
                {route.estimatedMinutes} min
              </div>
            </div>

            <div className="rounded-xl bg-gray-50 dark:bg-gray-900/50 p-3 border border-gray-200/70 dark:border-gray-700/70">
              <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                <Ruler className="w-3.5 h-3.5" />
                Distance
              </div>
              <div className="text-lg font-bold text-gray-900 dark:text-white mt-0.5">
                {route.distanceKm} km
              </div>
            </div>

            <div className="rounded-xl bg-gray-50 dark:bg-gray-900/50 p-3 border border-gray-200/70 dark:border-gray-700/70">
              <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                <Route className="w-3.5 h-3.5" />
                Stops
              </div>
              <div className="text-lg font-bold text-gray-900 dark:text-white mt-0.5">
                {route.stops}
              </div>
            </div>

            <div className="rounded-xl bg-gray-50 dark:bg-gray-900/50 p-3 border border-gray-200/70 dark:border-gray-700/70">
              <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                <IndianRupee className="w-3.5 h-3.5" />
                Fare
              </div>
              <div className="text-lg font-bold text-blue-600 dark:text-blue-400 mt-0.5">
                ₹{route.fareInr}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 dark:text-gray-400">
            <span>
              Slab: <strong className="text-gray-700 dark:text-gray-200">{route.fareSlabLabel}</strong> · Uniform fare
            </span>
            <button
              type="button"
              onClick={() => setShowFareChart((prev) => !prev)}
              className="text-blue-600 dark:text-blue-400 hover:underline font-medium cursor-pointer"
            >
              {showFareChart ? 'Hide Fare Chart' : 'View Fare Chart'}
            </button>
          </div>

          {showFareChart && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-3 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 text-xs">
              {HMRL_FARE_SLABS.map((slab) => (
                <div
                  key={slab.label}
                  className={`px-2 py-1.5 rounded-lg border ${
                    slab.label === route.fareSlabLabel
                      ? 'bg-blue-50 dark:bg-blue-900/40 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300 font-semibold'
                      : 'bg-white/70 dark:bg-gray-800/60 border-gray-200/70 dark:border-gray-700/70 text-gray-600 dark:text-gray-300'
                  }`}
                >
                  <div>{slab.label}</div>
                  <div className="font-bold">₹{slab.fareInr}</div>
                </div>
              ))}
            </div>
          )}

          {route.segments.length > 0 && (
            <div className="rounded-xl bg-blue-50/80 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/60 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-lg bg-blue-600 text-white shrink-0">
                  <TrainFront className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-medium uppercase tracking-wide text-blue-700 dark:text-blue-300">
                    Start Boarding Guide
                  </div>
                  <div className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                    {getLocalizedStationName(route.segments[0].boardingStation, language)} · Towards{' '}
                    {getLocalizedStationName(route.segments[0].towardsTerminus, language)}
                  </div>
                  {route.segments[0].platformLevel && (
                    <div className="text-[11px] text-gray-600 dark:text-gray-400">
                      {route.segments[0].platformLevel}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="inline-flex items-center px-3 py-1.5 rounded-lg bg-blue-600 text-white text-sm font-bold shadow-xs">
                  Platform {route.segments[0].platformNumber}
                </span>
              </div>
            </div>
          )}

          <div className="space-y-2.5">
            {route.segments.map((segment, index) => (
              <div
                key={`${segment.line.id}-${index}`}
                className="rounded-xl border border-gray-200 dark:border-gray-700 p-3 bg-white/60 dark:bg-gray-900/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2 py-0.5 rounded-md ${segment.line.badgeClass}`}
                  >
                    <span className={`w-2 h-2 rounded-full ${segment.line.dotClass}`} />
                    {segment.line.name}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {segment.stations.length - 1} stops · {segment.distanceKm} km · ~{segment.durationMinutes} min (
                    {liveStatus.isOperating
                      ? `next in ~${liveStatus.nextTrainMin[segment.line.id]}m`
                      : 'Opens 6 AM'}
                    )
                  </span>
                </div>

                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-gray-50 dark:bg-gray-800/70 border border-gray-200/80 dark:border-gray-700/80 text-xs">
                  <div className="text-gray-700 dark:text-gray-200">
                    <span className="font-semibold">
                      {index === 0 ? 'Board at ' : 'Transfer at '}
                      {getLocalizedStationName(segment.boardingStation, language)}
                    </span>
                    <span className="text-gray-500 dark:text-gray-400">
                      {' '}
                      · Towards{' '}
                      <strong className="text-gray-800 dark:text-gray-100">
                        {getLocalizedStationName(segment.towardsTerminus, language)}
                      </strong>
                    </span>
                    {segment.platformLevel && (
                      <span className="ml-1.5 text-[11px] text-gray-500 dark:text-gray-400">
                        ({segment.platformLevel})
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-gray-900 text-white dark:bg-white dark:text-gray-900 font-bold text-xs shrink-0">
                    Platform {segment.platformNumber}
                  </span>
                </div>

                <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
                  {segment.stations
                    .map((s) => getLocalizedStationName(s, language))
                    .join(' → ')}
                </p>
              </div>
            ))}

            {route.interchanges.length > 0 && (
              <p className="text-xs text-amber-700 dark:text-amber-300 font-medium">
                Interchange at:{' '}
                {route.interchanges
                  .map((s) => getLocalizedStationName(s, language))
                  .join(', ')}{' '}
                (includes transfer walk &amp; {isPeakHour ? 'peak' : 'off-peak'} wait)
              </p>
            )}
          </div>
        </div>
      ) : null}

      {/* Saved Cloud Routes when signed in */}
      {uid && savedRoutes.length > 0 && (
        <div className="mt-4 pt-3 border-t border-gray-200/70 dark:border-gray-700/70">
          <div className="text-xs font-medium text-gray-600 dark:text-gray-300 mb-2">
            Saved Routes
          </div>
          <div className="space-y-1.5">
            {savedRoutes.map((sr) => (
              <div
                key={sr.id}
                className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-gray-50 dark:bg-gray-900/40 border border-gray-200/70 dark:border-gray-700/70 text-xs"
              >
                <button
                  type="button"
                  onClick={() => {
                    setFromStation(sr.fromStation);
                    setToStation(sr.toStation);
                    setIsPeakHour(sr.isPeakHour);
                  }}
                  className="text-left flex-1 truncate font-medium text-gray-800 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                >
                  {sr.fromStation} → {sr.toStation} ({sr.distanceKm} km · ₹{sr.fareInr})
                </button>
                <button
                  type="button"
                  aria-label="Delete saved route"
                  onClick={() => deleteSavedRoute(sr.id)}
                  className="ml-2 text-gray-400 hover:text-red-500 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default RoutePlanner;

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { RouteResult, findMetroRoute } from '@/data/metroData';
import {
  AppLanguage,
  LiveServiceStatus,
  findNearestStation,
  getLiveServiceStatus,
} from '@/data/metroDetails';

interface NearestResult {
  name: string;
  distanceKm: number;
  walkMinutes: number;
}

interface MetroContextValue {
  fromStation: string;
  toStation: string;
  setFromStation: (station: string) => void;
  setToStation: (station: string) => void;
  swapStations: () => void;
  isPeakHour: boolean;
  setIsPeakHour: (peak: boolean) => void;
  activeRoute: RouteResult | null;
  highlightRouteOnMap: boolean;
  setHighlightRouteOnMap: (v: boolean) => void;
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  liveStatus: LiveServiceStatus;
  nearestStation: NearestResult | null;
  locatingNearest: boolean;
  geoError: string | null;
  locateNearestStation: (setAsOrigin?: boolean) => void;
}

const MetroContext = createContext<MetroContextValue | undefined>(undefined);

export const MetroProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [liveStatus, setLiveStatus] = useState<LiveServiceStatus>(() =>
    getLiveServiceStatus()
  );
  const [fromStation, setFromStation] = useState<string>('Miyapur');
  const [toStation, setToStation] = useState<string>('HITEC City');
  const [isPeakHour, setIsPeakHour] = useState<boolean>(() => getLiveServiceStatus().isPeak);
  const [highlightRouteOnMap, setHighlightRouteOnMap] = useState<boolean>(true);
  const [language, setLanguage] = useState<AppLanguage>('en');
  const [nearestStation, setNearestStation] = useState<NearestResult | null>(null);
  const [locatingNearest, setLocatingNearest] = useState<boolean>(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveStatus(getLiveServiceStatus());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const activeRoute = useMemo(
    () => findMetroRoute(fromStation, toStation, isPeakHour),
    [fromStation, toStation, isPeakHour]
  );

  const swapStations = () => {
    setFromStation(toStation);
    setToStation(fromStation);
  };

  const locateNearestStation = (setAsOrigin = true) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoError('Geolocation is not supported in this browser.');
      return;
    }
    setLocatingNearest(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const res = findNearestStation(pos.coords.latitude, pos.coords.longitude);
        setNearestStation(res);
        if (setAsOrigin) {
          setFromStation(res.name);
        }
        setLocatingNearest(false);
      },
      (err) => {
        setGeoError(err.message || 'Location permission denied.');
        setLocatingNearest(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <MetroContext.Provider
      value={{
        fromStation,
        toStation,
        setFromStation,
        setToStation,
        swapStations,
        isPeakHour,
        setIsPeakHour,
        activeRoute,
        highlightRouteOnMap,
        setHighlightRouteOnMap,
        language,
        setLanguage,
        liveStatus,
        nearestStation,
        locatingNearest,
        geoError,
        locateNearestStation,
      }}
    >
      {children}
    </MetroContext.Provider>
  );
};

export function useMetro(): MetroContextValue {
  const ctx = useContext(MetroContext);
  if (!ctx) {
    throw new Error('useMetro must be used inside MetroProvider');
  }
  return ctx;
}

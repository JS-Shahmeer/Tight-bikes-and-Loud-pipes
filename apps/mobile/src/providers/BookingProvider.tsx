import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { Place, RideType, Rider, StopRole } from '@tblp/shared';
import { getRider } from '@/data/passenger';
import { MATCHED_RIDER, PLACES } from '@/data/places';

export type Stop = Place & { role: StopRole; key: string };

export type Leg = { from: Stop; to: Stop; km: number; minutes: number; fare: number };

export type Tier = 'standard' | 'premium';

const BASE_FARE = 2.2;
const PER_KM = 1.15;
const AVG_KMH = 24;
const TIER_MULTIPLIER: Record<Tier, number> = { standard: 1, premium: 1.55 };

let seq = 0;
const newKey = () => `stop_${Date.now()}_${seq++}`;
const toStop = (place: Place, role: StopRole): Stop => ({ ...place, role, key: newKey() });
/** Distance on the stylised map, scaled to roughly match city kilometres. */
const distanceKm = (a: Place, b: Place) => 16 * Math.hypot(a.x - b.x, a.y - b.y);

const defaultStops = () => [toStop(PLACES[0], 'pickup'), toStop(PLACES[3], 'stop'), toStop(PLACES[1], 'dropoff')];

type BookingContextValue = {
  stops: Stop[];
  tier: Tier;
  legs: Leg[];
  total: number;
  totalKm: number;
  totalMin: number;
  rider: typeof MATCHED_RIDER;
  selectedRider: Rider;
  selectedBikeId: string;
  rideType: RideType;
  scheduleAt: string;
  requestedRiderIds: string[];
  hourlyRate: number;
  estimatedHours: number;
  /** Hourly fare: rider's rate × estimated hours. */
  hourlyFare: number;
  setSelectedRider: (rider: Rider) => void;
  setSelectedBike: (id: string) => void;
  setRideType: (type: RideType) => void;
  setScheduleAt: (when: string) => void;
  toggleRequestedRider: (id: string) => void;
  setPickup: (place: Place) => void;
  setDropoff: (place: Place) => void;
  addStop: (place: Place) => void;
  removeStop: (key: string) => void;
  reorderStops: (stops: Stop[]) => void;
  setTier: (tier: Tier) => void;
  reset: () => void;
};

const BookingContext = createContext<BookingContextValue | null>(null);

/** In-progress booking: chosen rider and bike, ride type, the A → B → C route and the fare estimate. */
export function BookingProvider({ children }: { children: ReactNode }) {
  const [stops, setStops] = useState<Stop[]>(defaultStops);
  const [tier, setTier] = useState<Tier>('standard');
  const [selectedRider, setRider] = useState<Rider>(getRider());
  const [selectedBikeId, setSelectedBike] = useState(getRider().bikes[0].id);
  const [rideType, setRideType] = useState<RideType>('asap');
  const [scheduleAt, setScheduleAt] = useState('Tomorrow · 9:00 AM');
  const [requestedRiderIds, setRequested] = useState<string[]>([]);

  const setSelectedRider = useCallback((r: Rider) => {
    setRider(r);
    setSelectedBike(r.bikes[0].id);
    setRequested([]);
  }, []);

  const toggleRequestedRider = useCallback((id: string) => {
    setRequested((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }, []);

  const setPickup = useCallback((place: Place) => {
    setStops((s) => {
      const next = [...s];
      if (next.length === 0) return [toStop(place, 'pickup')];
      next[0] = { ...toStop(place, 'pickup'), key: next[0].key };
      return next;
    });
  }, []);

  const setDropoff = useCallback((place: Place) => {
    setStops((s) => {
      const next = [...s];
      const last = next.length - 1;
      next[last] = { ...toStop(place, 'dropoff'), key: next[last].key };
      return next;
    });
  }, []);

  const addStop = useCallback((place: Place) => {
    setStops((s) => {
      const next = [...s];
      next.splice(Math.max(1, next.length - 1), 0, toStop(place, 'stop'));
      return next;
    });
  }, []);

  const removeStop = useCallback((key: string) => {
    setStops((s) => s.filter((x) => x.key !== key || x.role !== 'stop'));
  }, []);

  const reset = useCallback(() => {
    setStops(defaultStops());
    setTier('standard');
    setRequested([]);
  }, []);

  const { legs, total, totalKm, totalMin } = useMemo(() => {
    const out: Leg[] = [];
    let sum = 0;
    let km = 0;
    let min = 0;
    for (let i = 0; i < stops.length - 1; i++) {
      const from = stops[i];
      const to = stops[i + 1];
      const d = distanceKm(from, to);
      const minutes = Math.max(1, Math.round((d / AVG_KMH) * 60));
      const fare = (BASE_FARE + d * PER_KM) * TIER_MULTIPLIER[tier];
      out.push({ from, to, km: d, minutes, fare });
      sum += fare;
      km += d;
      min += minutes;
    }
    return { legs: out, total: sum, totalKm: km, totalMin: min };
  }, [stops, tier]);

  const hourlyRate = selectedRider.hourlyRate;
  const estimatedHours = useMemo(() => Math.max(0.5, Math.round((totalMin / 60) * 2) / 2), [totalMin]);
  const hourlyFare = hourlyRate * estimatedHours;

  const value = useMemo<BookingContextValue>(
    () => ({
      stops,
      tier,
      legs,
      total,
      totalKm,
      totalMin,
      rider: MATCHED_RIDER,
      selectedRider,
      selectedBikeId,
      rideType,
      scheduleAt,
      requestedRiderIds,
      hourlyRate,
      estimatedHours,
      hourlyFare,
      setSelectedRider,
      setSelectedBike,
      setRideType,
      setScheduleAt,
      toggleRequestedRider,
      setPickup,
      setDropoff,
      addStop,
      removeStop,
      reorderStops: setStops,
      setTier,
      reset,
    }),
    [
      stops,
      tier,
      legs,
      total,
      totalKm,
      totalMin,
      selectedRider,
      selectedBikeId,
      rideType,
      scheduleAt,
      requestedRiderIds,
      hourlyRate,
      estimatedHours,
      hourlyFare,
      setSelectedRider,
      toggleRequestedRider,
      setPickup,
      setDropoff,
      addStop,
      removeStop,
      reset,
    ],
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used within BookingProvider');
  return ctx;
}

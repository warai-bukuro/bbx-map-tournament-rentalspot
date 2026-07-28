import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchApiEvents } from '../api/events';
import { fetchRentalSpots } from '../api/rentalSpots';
import { geocodeAddresses, isCachedAddresses } from '../utils/geocode';
import { resolveAddress, resolvePrefecture } from '../utils/address';
import { mapEventType, mapAgeCategory, mapTournamentGrade } from '../utils/mappers';
import type { TournamentEvent, RentalSpot } from '../types';

export function useAppData() {
  const [events, setEvents] = useState<TournamentEvent[]>([]);
  const [rentalSpots, setRentalSpots] = useState<RentalSpot[]>([]);
  const [loading, setLoading] = useState(true);
  const [geocoding, setGeocoding] = useState(false);
  const [geocodeProgress, setGeocodeProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isFirstLoad = useRef(true);
  const currentLoadId = useRef(0);

  const loadEvents = useCallback(async () => {
    const loadId = ++currentLoadId.current;
    const isCancelled = () => currentLoadId.current !== loadId;

    try {
      setLoading(true);
      setError(null);

      const apiEvents = await fetchApiEvents();

      if (isCancelled()) return;

      const addresses = [...new Set(apiEvents.map(resolveAddress).filter(Boolean))];

      setLoading(false);

      const hasCachedAll = isCachedAddresses(addresses);
      if (!hasCachedAll) {
        setGeocoding(true);
      }

      const createEvent = (e: typeof apiEvents[0], latlng: { lat: number; lng: number }): TournamentEvent => ({
        id: String(e.id),
        name: e.name ?? e.event_type_open_name,
        type: mapEventType(e),
        ageCategory: mapAgeCategory(e),
        grade: mapTournamentGrade(e),
        startDate: e.start_date,
        venue: e.place_name || e.shop_name,
        address: resolveAddress(e),
        prefecture: resolvePrefecture(e),
        lat: latlng.lat,
        lng: latlng.lng,
        uketsuke: e.uketsuke,
        price: e.price ?? undefined,
        capacity: e.capacity || undefined,
        shikaku: e.shikaku || undefined,
        houhou: e.houhou ?? undefined,
        annai: e.annai || undefined,
        media: e.media ?? undefined,
        keishiki: e.keishiki || undefined,
        motimono: e.motimono || undefined,
        tyuui: e.tyuui ?? undefined,
        detailUrl: e.detail_link_url ?? undefined,
      });

      const addressToEvents = new Map<string, typeof apiEvents>();
      for (const e of apiEvents) {
        const addr = resolveAddress(e);
        if (!addressToEvents.has(addr)) {
          addressToEvents.set(addr, []);
        }
        addressToEvents.get(addr)!.push(e);
      }

      let coords: Record<string, { lat: number; lng: number } | null> = {};

      if (hasCachedAll) {
        coords = await geocodeAddresses(addresses);
        const newEventsList: TournamentEvent[] = [];
        apiEvents.forEach(e => {
          const addr = resolveAddress(e);
          const latlng = coords[addr];
          if (latlng) {
            newEventsList.push(createEvent(e, latlng));
          }
        });
        setEvents(newEventsList);
      } else {
        coords = await geocodeAddresses(
          addresses,
          (done, total) => {
            if (!isCancelled()) setGeocodeProgress({ done, total });
          },
          (address, latlng) => {
            if (isCancelled()) return;

            if (latlng) {
              const eventsForAddr = addressToEvents.get(address) || [];
              const newEvents = eventsForAddr.map(e => createEvent(e, latlng));
              setEvents(prev => {
                const ids = new Set(prev.map(e => e.id));
                const filtered = newEvents.filter(e => !ids.has(e.id));
                return [...prev, ...filtered];
              });
            }
          },
        );
      }

      if (isCancelled()) return;

      const failed: typeof apiEvents = [];
      apiEvents.forEach(e => {
        const addr = resolveAddress(e);
        if (!coords[addr]) {
          failed.push(e);
        }
      });

      console.info(
        `[BBX Map] 取得: ${apiEvents.length} 件 / 表示: ${apiEvents.length - failed.length} 件 / 失敗: ${failed.length} 件`,
      );
      if (failed.length > 0) {
        console.warn(
          '[BBX Map] 地図に表示できなかったイベント:',
          failed.map(e => ({
            id: e.id,
            name: e.name ?? e.event_type_open_name,
            resolvedAddress: resolveAddress(e),
            place_address: e.place_address,
            address1: e.address1,
            address2: e.address2,
          })),
        );
      }
    } catch (err) {
      if (!isCancelled()) {
        setError(err instanceof Error ? err.message : 'データの取得に失敗しました');
      }
    } finally {
      if (!isCancelled()) {
        setLoading(false);
        setGeocoding(false);
        setGeocodeProgress(null);
        isFirstLoad.current = false;
      }
    }
  }, []);

  const loadRentalSpots = useCallback(async () => {
    try {
      const spots = await fetchRentalSpots(
        (done, total) => setGeocodeProgress({ done, total }),
        (address, latlng) => {
          if (latlng) {
            setRentalSpots(prev => {
              const idx = prev.findIndex(s => s.address === address);
              if (idx >= 0) {
                const next = [...prev];
                next[idx] = { ...next[idx], lat: latlng.lat, lng: latlng.lng };
                return next;
              }
              return prev;
            });
          }
        },
      );
      setRentalSpots(spots);
    } catch (err) {
      console.error('Failed to load rental spots:', err);
    }
  }, []);

  useEffect(() => {
    loadEvents();
    loadRentalSpots();
  }, [loadEvents, loadRentalSpots]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        loadEvents();
        loadRentalSpots();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [loadEvents, loadRentalSpots]);

  return {
    events,
    rentalSpots,
    loading,
    geocoding,
    geocodeProgress,
    error,
    isFirstLoad,
  };
}

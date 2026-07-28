import { useEffect, useRef, useState } from 'react';
import { useMap, useMapEvents } from 'react-leaflet';
import { MAP_POS_KEY } from '../../constants/cacheKeys';

function saveMapPos(map: ReturnType<typeof useMap>) {
  const c = map.getCenter();
  sessionStorage.setItem(MAP_POS_KEY, JSON.stringify({ lat: c.lat, lng: c.lng, zoom: map.getZoom() }));
}

export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);
  return isMobile;
}

export function FlyToSelected({ events, selectedId, flyZoom }: { events: import('../../types').TournamentEvent[]; selectedId: string | null; flyZoom: boolean }) {
  const map = useMap();
  const prevId = useRef<string | null>(null);

  useEffect(() => {
    if (!selectedId || selectedId === prevId.current) return;
    const event = events.find(e => e.id === selectedId);
    if (event) {
      if (flyZoom) {
        map.flyTo([event.lat, event.lng], 14, { duration: 0.8 });
      } else {
        map.panTo([event.lat, event.lng], { animate: true, duration: 0.5 });
      }
      prevId.current = selectedId;
    }
  }, [selectedId, events, map, flyZoom]);

  return null;
}

export function LocateButton() {
  const map = useMap();
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');

  function handleLocate() {
    if (!navigator.geolocation) { setStatus('error'); return; }
    setStatus('loading');
    navigator.geolocation.getCurrentPosition(
      pos => { map.flyTo([pos.coords.latitude, pos.coords.longitude], 13, { duration: 1 }); setStatus('idle'); },
      () => setStatus('error'),
      { timeout: 8000 },
    );
  }

  const label = status === 'loading' ? '…' : status === 'error' ? '✕' : '⊕';
  const title = status === 'error' ? '位置情報を取得できませんでした' : '現在地に移動';

  return (
    <button
      className={`locate-btn${status === 'error' ? ' locate-btn--error' : ''}`}
      onClick={handleLocate} title={title} aria-label={title}
    >
      {label}
    </button>
  );
}

export function InitialLocate() {
  const map = useMap();
  const done = useRef(false);

  useMapEvents({
    moveend() { saveMapPos(map); },
    zoomend() { saveMapPos(map); },
  });

  useEffect(() => {
    if (done.current) return;
    done.current = true;

    const saved = sessionStorage.getItem(MAP_POS_KEY);
    if (saved) {
      const { lat, lng, zoom } = JSON.parse(saved);
      map.setView([lat, lng], zoom, { animate: false });
      return;
    }

    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      pos => map.setView([pos.coords.latitude, pos.coords.longitude], 10),
      () => {},
      { timeout: 5000 },
    );
  }, [map]);

  return null;
}

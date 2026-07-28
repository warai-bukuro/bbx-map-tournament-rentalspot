import { useMemo } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import type { TournamentEvent, RentalSpot } from '../types';
import { InitialLocate, FlyToSelected, LocateButton } from './MapView/MapControls';
import { EventMarkers } from './MapView/EventMarkers';
import { RentalMarkers } from './MapView/RentalMarkers';

interface Props {
  events: TournamentEvent[];
  rentalSpots: RentalSpot[];
  showRentals: boolean;
  selectedId: string | null;
  onSelect: (event: TournamentEvent) => void;
  onSelectRental: (spot: RentalSpot) => void;
  flyZoom: boolean;
}

function locKey(e: TournamentEvent) {
  return `${e.lat.toFixed(5)},${e.lng.toFixed(5)}`;
}

export function MapView({ events, rentalSpots, showRentals, selectedId, onSelect, onSelectRental, flyZoom }: Props) {
  const groups = useMemo(() => {
    const map = new Map<string, TournamentEvent[]>();
    for (const e of events) {
      const k = locKey(e);
      const g = map.get(k) ?? [];
      g.push(e);
      map.set(k, g);
    }
    return [...map.values()];
  }, [events]);

  return (
    <MapContainer
      center={[36.2, 138.2]}
      zoom={5}
      style={{ height: '100%', width: '100%' }}
      zoomControl={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <InitialLocate />
      <FlyToSelected events={events} selectedId={selectedId} flyZoom={flyZoom} />
      <LocateButton />
      <EventMarkers groups={groups} selectedId={selectedId} onSelect={onSelect} />
      {showRentals && rentalSpots.length > 0 && (
        <RentalMarkers spots={rentalSpots} selectedId={selectedId} onSelect={onSelectRental} />
      )}
    </MapContainer>
  );
}

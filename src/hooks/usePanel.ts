import { useState, useMemo, useCallback } from 'react';
import type { TournamentEvent, RentalSpot } from '../types';

type SelectedItem = { type: 'event'; id: string } | { type: 'rental'; id: string } | null;

export function usePanel(filteredEvents: TournamentEvent[], filteredRentalSpots: RentalSpot[]) {
  const [selectedItem, setSelectedItem] = useState<SelectedItem>(null);
  const [flyZoom, setFlyZoom] = useState(false);

  const panelEvents = useMemo(() => {
    if (!selectedItem || selectedItem.type !== 'event') return [];
    const selected = filteredEvents.find(e => e.id === selectedItem.id);
    if (!selected) return [];
    const lat = selected.lat.toFixed(5);
    const lng = selected.lng.toFixed(5);
    return filteredEvents.filter(
      e => e.lat.toFixed(5) === lat && e.lng.toFixed(5) === lng,
    );
  }, [selectedItem, filteredEvents]);

  const panelRentalSpots = useMemo(() => {
    if (!selectedItem || selectedItem.type !== 'rental') return [];
    const selected = filteredRentalSpots.find(s => s.id === selectedItem.id);
    if (!selected || selected.lat === null || selected.lng === null) return [];
    const lat = selected.lat.toFixed(5);
    const lng = selected.lng.toFixed(5);
    return filteredRentalSpots.filter(
      s => s.lat !== null && s.lng !== null && s.lat.toFixed(5) === lat && s.lng.toFixed(5) === lng,
    );
  }, [selectedItem, filteredRentalSpots]);

  const handleSelectEvent = useCallback((event: TournamentEvent, zoom = false) => {
    setFlyZoom(zoom);
    setSelectedItem({ type: 'event', id: event.id });
    return 'event';
  }, []);

  const handleSelectRental = useCallback((spot: RentalSpot, zoom = false) => {
    setFlyZoom(zoom);
    setSelectedItem({ type: 'rental', id: spot.id });
    return 'rental';
  }, []);

  return {
    selectedItem,
    setSelectedItem,
    flyZoom,
    panelEvents,
    panelRentalSpots,
    handleSelectEvent,
    handleSelectRental,
  };
}

import { useState, useMemo, useCallback } from 'react';
import { RENTAL_CHAIN_LABELS } from '../constants/labels';
import type { TournamentEvent, AgeCategory, TournamentGrade, RentalChain } from '../types';

const ALL_GRADES: TournamentGrade[] = ['G3', 'G2', 'G1', 'S1', 'other'];
const ALL_RENTAL_CHAINS: RentalChain[] = ['katsuatsu', 'kidsland-us', 'cote-dazur', 'beyblade-bar-tokyo', 'katori-jinja', 'hotel-monday', 'round1-spoccha', 'other'];

export function useFilters(events: TournamentEvent[], rentalSpots: import('../types').RentalSpot[]) {
  const [activeAgeCategories, setActiveAgeCategories] = useState<Set<AgeCategory>>(new Set(['open']));
  const [activeGrades, setActiveGrades] = useState<Set<TournamentGrade>>(new Set(ALL_GRADES));
  const [activeRentalChains, setActiveRentalChains] = useState<Set<RentalChain>>(new Set(ALL_RENTAL_CHAINS));
  const [showEvents, setShowEvents] = useState(true);
  const [showRentals, setShowRentals] = useState(true);
  const [query, setQuery] = useState('');

  const toggleAge = useCallback((cat: AgeCategory) => {
    setActiveAgeCategories(prev => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  }, []);

  const toggleGrade = useCallback((grade: TournamentGrade) => {
    setActiveGrades(prev => {
      const next = new Set(prev);
      if (next.has(grade)) next.delete(grade);
      else next.add(grade);
      return next;
    });
  }, []);

  const toggleRentalChain = useCallback((chain: RentalChain) => {
    setActiveRentalChains(prev => {
      const next = new Set(prev);
      if (next.has(chain)) next.delete(chain);
      else next.add(chain);
      return next;
    });
  }, []);

  const filteredEvents = useMemo(() => {
    if (!showEvents) return [];
    const q = query.trim().toLowerCase();
    return events.filter(e => {
      if (!activeAgeCategories.has(e.ageCategory)) return false;
      if (!activeGrades.has(e.grade)) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.venue.toLowerCase().includes(q) ||
        e.prefecture.toLowerCase().includes(q) ||
        e.address.toLowerCase().includes(q)
      );
    });
  }, [events, showEvents, activeAgeCategories, activeGrades, query]);

  const filteredRentalSpots = useMemo(() => {
    if (!showRentals) return [];
    const q = query.trim().toLowerCase();
    return rentalSpots.filter(s => {
      if (!activeRentalChains.has(s.chain)) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        RENTAL_CHAIN_LABELS[s.chain].toLowerCase().includes(q) ||
        s.prefecture?.toLowerCase().includes(q) ||
        s.address.toLowerCase().includes(q)
      );
    });
  }, [rentalSpots, showRentals, activeRentalChains, query]);

  return {
    activeAgeCategories,
    activeGrades,
    activeRentalChains,
    showEvents,
    showRentals,
    query,
    toggleAge,
    toggleGrade,
    toggleRentalChain,
    setShowEvents,
    setShowRentals,
    setQuery,
    filteredEvents,
    filteredRentalSpots,
  };
}

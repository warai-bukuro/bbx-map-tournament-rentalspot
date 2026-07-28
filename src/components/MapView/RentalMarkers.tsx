import { useEffect, useMemo, useState } from 'react';
import { Marker, Popup, Tooltip, useMap, useMapEvents } from 'react-leaflet';
import { DivIcon, type LatLngBounds } from 'leaflet';
import { RENTAL_CHAIN_COLORS } from '../../constants/colors';
import { RENTAL_CHAIN_LABELS } from '../../constants/labels';
import { useIsMobile } from './MapControls';
import type { RentalSpot } from '../../types';

function rentalLocKey(e: RentalSpot) {
  return `${e.id}-${e.lat?.toFixed(5) ?? 0},${e.lng?.toFixed(5) ?? 0}`;
}

function createRentalIcon(color: string, isSelected: boolean) {
  const size = isSelected ? 20 : 14;
  const borderWidth = isSelected ? 4 : 2;
  const selectedClass = isSelected ? ' rental-marker-icon--selected' : '';
  return new DivIcon({
    html: `<div class="rental-marker-icon${selectedClass}" style="width: ${size}px; height: ${size}px; background: ${color}; border: ${borderWidth}px solid #111; border-radius: 3px; box-shadow: 0 1px 4px rgba(0,0,0,0.4);"></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    className: 'rental-div-icon',
  });
}

function RentalPopupContent({ spot, onSelect }: { spot: RentalSpot; onSelect: (s: RentalSpot) => void }) {
  const chainLabel = RENTAL_CHAIN_LABELS[spot.chain] ?? spot.chain;
  const color = RENTAL_CHAIN_COLORS[spot.chain] ?? '#78909c';

  return (
    <div className="map-popup rental-popup">
      <p className="popup-venue">
        <span className="popup-badge" style={{ background: color }}>{chainLabel}</span>
        {spot.name}
      </p>
      <p className="popup-address">{spot.address}</p>
      {spot.phone && (
        <p className="popup-address">📞 {spot.phone}</p>
      )}
      <a
        className="popup-maps-link"
        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(spot.address)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        Google Maps ↗
      </a>
      <div className="popup-detail__actions">
        <button
          className="popup-detail__link popup-detail__link--panel"
          onClick={e => { e.stopPropagation(); onSelect(spot); }}
        >
          右パネルで開く
        </button>
      </div>
    </div>
  );
}

export function RentalMarkers({ spots, selectedId, onSelect }: { spots: RentalSpot[]; selectedId: string | null; onSelect: (spot: RentalSpot) => void }) {
  const [bounds, setBounds] = useState<LatLngBounds | null>(null);
  const isMobile = useIsMobile();

  useMapEvents({
    moveend(e) { setBounds(e.target.getBounds()); },
    zoomend(e) { setBounds(e.target.getBounds()); },
    load(e)    { setBounds(e.target.getBounds()); },
  });

  const map = useMap();
  useEffect(() => { setBounds(map.getBounds()); }, [map]);

  const visible = useMemo(() => {
    if (!bounds) return spots.filter(s => s.lat !== null && s.lng !== null);
    const pad = bounds.pad(isMobile ? 0.3 : 0.1);
    return spots.filter(s => s.lat !== null && s.lng !== null && pad.contains([s.lat, s.lng]));
  }, [spots, bounds, isMobile]);

  return (
    <>
      {visible.map(spot => {
        const isSelected = spot.id === selectedId;
        const color = RENTAL_CHAIN_COLORS[spot.chain] ?? '#78909c';

        return (
          <Marker
            key={rentalLocKey(spot)}
            position={[spot.lat!, spot.lng!]}
            icon={createRentalIcon(color, isSelected)}
            eventHandlers={{ click: () => onSelect(spot) }}
          >
            <Tooltip
              permanent
              direction="top"
              offset={[0, -14]}
              className="marker-label"
            >
              {RENTAL_CHAIN_LABELS[spot.chain] ?? spot.chain}
            </Tooltip>
            <Popup minWidth={isMobile ? window.innerWidth - 24 : 240} maxHeight={400}>
              <RentalPopupContent spot={spot} onSelect={onSelect} />
            </Popup>
          </Marker>
        );
      })}
    </>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { CircleMarker, Popup, Tooltip, useMap, useMapEvents } from 'react-leaflet';
import L, { type LatLngBounds } from 'leaflet';
import { getBadgeColor, getBadgeLabel } from '../../utils/mappers';
import { formatDate, formatTime } from '../../utils/date';
import { linkify } from '../../utils/linkify';
import { useIsMobile } from './MapControls';
import type { TournamentEvent } from '../../types';

const canvasRenderer = L.canvas({ padding: 0.5 });

function nearestEvent(group: TournamentEvent[]): TournamentEvent {
  const now = Date.now();
  const sorted = [...group].sort(
    (a, b) => new Date(a.startDate.replace(/\//g, '-')).getTime()
            - new Date(b.startDate.replace(/\//g, '-')).getTime(),
  );
  return sorted.find(
    e => new Date(e.startDate.replace(/\//g, '-')).getTime() >= now,
  ) ?? sorted[sorted.length - 1];
}

function nearestDate(group: TournamentEvent[]): string {
  const d = new Date(nearestEvent(group).startDate.replace(/\//g, '-'));
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function locKey(e: TournamentEvent) {
  return `${e.lat.toFixed(5)},${e.lng.toFixed(5)}`;
}

function PopupDetail({ event, onSelect }: { event: TournamentEvent; onSelect: (e: TournamentEvent) => void }) {
  const time = formatTime(event.startDate);
  return (
    <div className="popup-detail">
      <p className="popup-detail__row">
        <span className="popup-detail__key">開催日</span>
        {formatDate(event.startDate)}{time && `　${time}`}
      </p>
      <p className="popup-detail__row">
        <span className="popup-detail__key">当日受付</span>
        {event.uketsuke ? 'あり' : 'なし'}
      </p>
      {event.price && (
        <p className="popup-detail__row">
          <span className="popup-detail__key">参加費</span>{event.price}
        </p>
      )}
      {event.capacity && (
        <p className="popup-detail__row">
          <span className="popup-detail__key">定員</span>{event.capacity} 名
        </p>
      )}
      {event.shikaku && (
        <p className="popup-detail__row">
          <span className="popup-detail__key">参加資格</span>{linkify(event.shikaku)}
        </p>
      )}
      {event.media && (
        <p className="popup-detail__row">
          <span className="popup-detail__key">参加方法</span>{linkify(event.media)}
        </p>
      )}
      {event.annai && (
        <p className="popup-detail__row">
          <span className="popup-detail__key">告知媒体</span>{linkify(event.annai)}
        </p>
      )}
      {event.keishiki && (
        <p className="popup-detail__row">
          <span className="popup-detail__key">大会形式</span>{linkify(event.keishiki)}
        </p>
      )}
      {event.motimono && (
        <p className="popup-detail__row">
          <span className="popup-detail__key">持ち物</span>{linkify(event.motimono)}
        </p>
      )}
      {event.tyuui && (
        <p className="popup-detail__row">
          <span className="popup-detail__key">お知らせ</span>{linkify(event.tyuui)}
        </p>
      )}
      <div className="popup-detail__actions">
        <button
          className="popup-detail__link popup-detail__link--panel"
          onClick={e => { e.stopPropagation(); onSelect(event); }}
        >
          右パネルで開く
        </button>
        <a
          className="popup-detail__link popup-detail__link--official"
          href={`https://beyblade.takaratomy.co.jp/beyblade-x/shop_event/manage/open_detail_all.html?id=${event.id}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={e => e.stopPropagation()}
        >
          公式詳細 ↗
        </a>
        {event.detailUrl && (
          <a
            className="popup-detail__link"
            href={event.detailUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={e => e.stopPropagation()}
          >
            公式ページ ↗
          </a>
        )}
      </div>
    </div>
  );
}

function PopupContent({ group, first, onSelect }: { group: TournamentEvent[]; first: TournamentEvent; onSelect: (e: TournamentEvent) => void }) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="map-popup">
      <p className="popup-venue">{first.prefecture} · {first.venue}</p>
      <p className="popup-address">{first.address}</p>
      <a
        className="popup-maps-link"
        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(first.address)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        Google Maps ↗
      </a>
      {group.length > 1 && (
        <p className="popup-count">{group.length} 件の大会</p>
      )}
      {group.map(event => {
        const expanded = expandedId === event.id;
        return (
          <div
            key={event.id}
            className={`popup-item${expanded ? ' popup-item--expanded' : ''}`}
            onClick={() => setExpandedId(expanded ? null : event.id)}
            role="button"
            tabIndex={0}
            onKeyDown={ev => ev.key === 'Enter' && setExpandedId(expanded ? null : event.id)}
          >
            <div className="popup-item__header">
              <span
                className="popup-badge"
                style={{ background: getBadgeColor(event) }}
              >
                {getBadgeLabel(event)}
              </span>
              <span className="popup-item__chevron">{expanded ? '▲' : '▼'}</span>
            </div>
            <p className="popup-name">{event.name}</p>
            <p className="popup-date">{formatDate(event.startDate)}</p>
            {expanded && <PopupDetail event={event} onSelect={onSelect} />}
          </div>
        );
      })}
    </div>
  );
}

export function EventMarkers({ groups, selectedId, onSelect }: { groups: TournamentEvent[][]; selectedId: string | null; onSelect: (event: TournamentEvent) => void }) {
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
    if (!bounds) return groups;
    const pad = bounds.pad(0.1);
    return groups.filter(g => pad.contains([g[0].lat, g[0].lng]));
  }, [groups, bounds]);

  return (
    <>
      {visible.map(group => {
        const first = group[0];
        const isSelected = group.some(e => e.id === selectedId);
        const fillColor = getBadgeColor(nearestEvent(group));

        return (
          <CircleMarker
            key={locKey(first)}
            center={[first.lat, first.lng]}
            radius={isSelected ? 14 : group.length > 1 ? 12 : 10}
            pathOptions={{
              color: '#111',
              weight: 1.5,
              fillColor,
              fillOpacity: 1,
            }}
            renderer={canvasRenderer}
            eventHandlers={{ click: () => onSelect(first) }}
          >
            <Tooltip
              permanent
              direction="top"
              offset={[0, -10]}
              className="marker-label"
            >
              {nearestDate(group)}
            </Tooltip>
            <Popup minWidth={isMobile ? window.innerWidth - 24 : 240} maxHeight={480}>
              <PopupContent
                group={group}
                first={first}
                onSelect={onSelect}
              />
            </Popup>
          </CircleMarker>
        );
      })}
    </>
  );
}

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { FilterIcon, MenuIcon } from "./components/Icons";
import { MapView } from './components/MapView';
import { EventList } from './components/EventList';
import { RentalSpotList } from './components/RentalSpotList';
import { EventDetail } from './components/EventDetail';
import { FilterBar } from './components/FilterBar';
import { useAppData } from './hooks/useAppData';
import { useFilters } from './hooks/useFilters';
import { usePanel } from './hooks/usePanel';
import { RENTAL_CHAIN_LABELS } from './constants/labels';
import type { RentalSpot } from './types';

export function App() {
  const {
    events,
    rentalSpots,
    loading,
    geocoding,
    geocodeProgress,
    error,
    isFirstLoad,
  } = useAppData();

  const {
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
  } = useFilters(events, rentalSpots);

  const {
    selectedItem,
    setSelectedItem,
    flyZoom,
    panelEvents,
    panelRentalSpots,
    handleSelectEvent,
    handleSelectRental,
  } = usePanel(filteredEvents, filteredRentalSpots);

  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth >= 768);
  const [menuOpen, setMenuOpen] = useState(false);

  const isInitializing = loading || geocoding;
  const isFirst = isFirstLoad.current;

  const onSelectEvent = (event: import('./types').TournamentEvent, zoom?: boolean) => {
    handleSelectEvent(event, zoom);
    if (window.innerWidth < 768) setSidebarOpen(false);
  };

  const onSelectRental = (spot: RentalSpot, zoom?: boolean) => {
    handleSelectRental(spot, zoom);
    if (window.innerWidth < 768) setSidebarOpen(false);
  };

  return (
    <div className="app">
      <header className="app-header">
        <button
          className={`app-header__menu${sidebarOpen ? ' app-header__menu--active' : ''}`}
          onClick={() => setSidebarOpen((o) => !o)}
          aria-label="フィルターを開く"
        >
          <FilterIcon />
        </button>
        <div className="app-header__title">
          <img
            className="app-header__logo"
            src="/favicon.svg"
            alt=""
            aria-hidden="true"
          />
          <span>BBX 大会マップ</span>
        </div>
        <div className="app-header__nav">
          <button
            className={`app-header__menu${menuOpen ? ' app-header__menu--active' : ''}`}
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="メニューを開く"
          >
            <MenuIcon />
          </button>
          {menuOpen && createPortal(
            <>
              <div className="app-header__overlay" onClick={() => setMenuOpen(false)} />
              <div className="app-header__popup">
                <a
                  className="app-header__popup-item"
                  href="https://beyblade.takaratomy.co.jp/beyblade-x/event/schedule.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                >
                  公式サイト ↗
                </a>
              </div>
            </>,
            document.body,
          )}
        </div>
      </header>

      <a
        className="promo-banner"
        href="https://x.com/noritsunetsune/status/2070102559923331508"
        target="_blank"
        rel="noopener noreferrer"
      >
        <img className="promo-banner__img" src="/promo-item.png" alt="SP Meter X" />
        <span className="promo-banner__label">PR</span>
        <span className="promo-banner__text">シュートパワーを手軽に計測できる自作デバイスを販売開始！ ↗</span>
      </a>

      {isInitializing && (
        <div className="loading-bar-top">
          <div className="loading-bar-top__content">
            <div className="loading-spinner-small" />
            <span className="loading-bar-top__text">
              {loading
                ? isFirst
                  ? "イベントを一括取得中"
                  : "データを更新中…"
                : geocodeProgress
                  ? isFirst
                    ? `地図情報を読み込み中（初回のみ）: ${geocodeProgress.done} / ${geocodeProgress.total}`
                    : `地図情報を更新中: ${geocodeProgress.done} / ${geocodeProgress.total}`
                  : "地図情報を取得中…"}
            </span>
          </div>
          {geocoding && geocodeProgress && (
            <div className="loading-bar-top__progress">
              <div
                className="loading-bar-top__progress-fill"
                style={{
                  width: `${(geocodeProgress.done / geocodeProgress.total) * 100}%`,
                }}
              />
            </div>
          )}
        </div>
      )}

      <div className="app-body">
        {sidebarOpen && (
          <div
            className="sidebar-backdrop"
            onClick={() => setSidebarOpen(false)}
          />
        )}
        <aside className={`sidebar${sidebarOpen ? " sidebar--open" : ""}`}>
          <FilterBar
            activeAgeCategories={activeAgeCategories}
            onToggleAge={toggleAge}
            activeGrades={activeGrades}
            onToggleGrade={toggleGrade}
            showEvents={showEvents}
            onToggleEvents={() => setShowEvents(e => !e)}
            showRentals={showRentals}
            onToggleRentals={() => setShowRentals(e => !e)}
            activeRentalChains={activeRentalChains}
            onToggleRentalChain={toggleRentalChain}
            query={query}
            onQueryChange={setQuery}
          />
          <div className="sidebar__count">
            {isInitializing
              ? "読み込み中…"
              : `${filteredEvents.length} 件の大会${showRentals ? ` / ${filteredRentalSpots.length} 件の貸出店舗` : ''}`}
          </div>
          {showEvents && (
            <EventList
              events={filteredEvents}
              selectedId={selectedItem?.type === 'event' ? selectedItem.id : null}
              onSelect={(e) => onSelectEvent(e, true)}
            />
          )}
          {showRentals && (
            <RentalSpotList
              spots={filteredRentalSpots}
              selectedId={selectedItem?.type === 'rental' ? selectedItem.id : null}
              onSelect={(s) => onSelectRental(s, true)}
            />
          )}
        </aside>

        <main className="map-wrapper">
          <footer className="app-footer">
            <a
              className="app-footer__link"
              href="https://x.com/noritsunetsune"
              target="_blank"
              rel="noopener noreferrer"
            >
              @noritsunetsune
            </a>
            <span className="app-footer__sep">·</span>
            <a
              className="app-footer__link"
              href="https://github.com/noritsune/bbx-tournament-map"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
          </footer>
          <MapView
            events={filteredEvents}
            rentalSpots={filteredRentalSpots}
            showRentals={showRentals}
            selectedId={selectedItem?.id ?? null}
            onSelect={(e) => onSelectEvent(e)}
            onSelectRental={(s) => onSelectRental(s)}
            flyZoom={flyZoom}
          />

          {error && !isInitializing && (
            <div className="error-overlay">
              <div className="error-box">
                <p className="error-box__title">データの取得に失敗しました</p>
                <p className="error-box__msg">{error}</p>
                <button
                  className="error-box__retry"
                  onClick={() => window.location.reload()}
                >
                  再試行
                </button>
              </div>
            </div>
          )}
        </main>

        {(selectedItem?.type === 'event' && panelEvents.length > 0) && (
          <aside className="detail-panel">
            {panelEvents.length > 1 && (
              <div className="detail-panel__header">
                <div className="detail-panel__meta">
                  <span className="detail-panel__title">
                    {panelEvents.length} 件の大会
                  </span>
                  <span className="detail-panel__venue">
                    {panelEvents[0].prefecture} · {panelEvents[0].venue}
                  </span>
                  <span className="detail-panel__address">
                    {panelEvents[0].address}
                  </span>
                  <a
                    className="detail-panel__maps-link"
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(panelEvents[0].address)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Google Maps ↗
                  </a>
                </div>
                <button
                  className="detail-panel__close"
                  onClick={() => setSelectedItem(null)}
                  aria-label="閉じる"
                >
                  ✕
                </button>
              </div>
            )}
            <div className="detail-panel__scroll">
              {panelEvents.map((ev, i) => (
                <div
                  key={ev.id}
                  className={i > 0 ? "detail-panel__divider" : ""}
                >
                  <EventDetail
                    event={ev}
                    onClose={() => setSelectedItem(null)}
                    hideVenue={panelEvents.length > 1}
                  />
                </div>
              ))}
            </div>
          </aside>
        )}

        {(selectedItem?.type === 'rental' && panelRentalSpots.length > 0) && (
          <aside className="detail-panel">
            {panelRentalSpots.length > 1 && (
              <div className="detail-panel__header">
                <div className="detail-panel__meta">
                  <span className="detail-panel__title">
                    {panelRentalSpots.length} 件の貸出店舗
                  </span>
                  <span className="detail-panel__venue">
                    {panelRentalSpots[0].prefecture} · {RENTAL_CHAIN_LABELS[panelRentalSpots[0].chain]}
                  </span>
                  <span className="detail-panel__address">
                    {panelRentalSpots[0].address}
                  </span>
                  <a
                    className="detail-panel__maps-link"
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(panelRentalSpots[0].address)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Google Maps ↗
                  </a>
                </div>
                <button
                  className="detail-panel__close"
                  onClick={() => setSelectedItem(null)}
                  aria-label="閉じる"
                >
                  ✕
                </button>
              </div>
            )}
            <div className="detail-panel__scroll">
              {panelRentalSpots.map((spot, i) => (
                <div
                  key={spot.id}
                  className={i > 0 ? "detail-panel__divider" : ""}
                >
                  <RentalDetail
                    spot={spot}
                    onClose={() => setSelectedItem(null)}
                    hideVenue={panelRentalSpots.length > 1}
                  />
                </div>
              ))}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

function RentalDetail({ spot, onClose, hideVenue }: { spot: RentalSpot; onClose: () => void; hideVenue?: boolean }) {
  const chainLabel = RENTAL_CHAIN_LABELS[spot.chain] ?? spot.chain;
  const chainColor = spot.chain && spot.chain !== 'other'
    ? (spot.chain === 'katsuatsu' ? '#e63946'
      : spot.chain === 'kidsland-us' ? '#f4a261'
      : spot.chain === 'cote-dazur' ? '#2a9d8f'
      : spot.chain === 'beyblade-bar-tokyo' ? '#e9c46a'
      : spot.chain === 'katori-jinja' ? '#78909c'
      : spot.chain === 'hotel-monday' ? '#ab47bc'
      : spot.chain === 'round1-spoccha' ? '#457b9d'
      : '#78909c')
    : '#78909c';

  return (
    <div className="rental-detail__content">
      <button
        className="event-detail__close"
        onClick={onClose}
        aria-label="閉じる"
      >
        ✕
      </button>

      {!hideVenue && (
        <div className="ed-header">
          <span className="rental-detail__chain" style={{ background: chainColor }}>
            {chainLabel}
          </span>
          <h1 className="rental-detail__name">{spot.name}</h1>
        </div>
      )}

      {!hideVenue && (
        <div className="rental-detail__section">
          <p className="rental-detail__address">{spot.address}</p>
          {spot.phone && <p className="rental-detail__phone">📞 {spot.phone}</p>}
        </div>
      )}

      <div className="rental-detail__actions">
        <a
          className="rental-detail__btn rental-detail__btn--primary"
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(spot.address)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Google Maps で開く
        </a>
      </div>
    </div>
  );
}

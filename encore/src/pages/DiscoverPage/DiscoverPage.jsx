import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useConcerts } from '../../hooks/useConcerts';
import { StarDisplay } from '../../components/StarRating';

export default function DiscoverPage() {
  const [query, setQuery] = useState('');
  const [selectedMood, setSelectedMood] = useState('All');
  const [hideCancelled, setHideCancelled] = useState(false);
  const { concerts, genre, listStatus, listError, setGenre, setSearch, retry } = useConcerts();
  
  const concertTypes = useMemo(() => ['All', ...new Set(concerts.map((concert) => concert.genre).filter(Boolean))], [concerts]);
  const moods = ['All', 'Happy', 'Sad', 'Angry'];

  function handleSearch(value) {
    setQuery(value);
    setSearch(value);
  }

  const filtered = useMemo(() => {
    return concerts.filter((concert) => {
      const matchesGenre = genre === 'All' || concert.genre === genre;
      const matchesMood = selectedMood === 'All' || concert.mood === selectedMood;
      const matchesCancelled = !hideCancelled || !concert.cancelled;
      const matchesSearch =
        !query.trim() ||
        `${concert.title} ${concert.genre} ${concert.location}`.toLowerCase().includes(query.trim().toLowerCase());
      return matchesGenre && matchesMood && matchesCancelled && matchesSearch;
    });
  }, [concerts, genre, selectedMood, hideCancelled, query]);

  return (
    <div className="encore-page">
      <div className="hero-copy">
        <p className="eyebrow">Encore events</p>
        <h1>Discover your next night out.</h1>
        <p>Find live music, comedy, and unforgettable experiences happening around you.</p>
      </div>

      <div className="discover-toolbar">
        <label className="search-field">
          <span className="sr-only">Search concerts</span>
          <input
            className="dark-input"
            aria-label="Search concerts"
            placeholder="Search concerts, genres, or locations"
            value={query}
            onChange={(event) => handleSearch(event.target.value)}
          />
        </label>
        <div className="genre-filters" aria-label="Filter by concert type">
          {concertTypes.map((type) => (
            <button
              className={`filter-chip${genre === type ? ' selected' : ''}`}
              type="button"
              key={type}
              onClick={() => setGenre(type)}
              aria-pressed={genre === type}
            >
              {type}
            </button>
          ))}
        </div>
        <label className="cancelled-filter-toggle">
          <input
            type="checkbox"
            checked={hideCancelled}
            onChange={(event) => setHideCancelled(event.target.checked)}
          />
          <span>Filter out cancelled shows</span>
        </label>
      </div>

      {(listStatus === 'idle' || listStatus === 'loading') && (
        <div className="state-panel" role="status">
          <h2>Loading concerts</h2>
          <p>Finding live music near you...</p>
        </div>
      )}
      {listStatus === 'error' && (
        <div className="state-panel" role="alert">
          <h2>Unable to load concerts</h2>
          <p>{listError}</p>
          <button className="accent-button" type="button" onClick={retry}>
            Try again
          </button>
        </div>
      )}
      {listStatus === 'success' && !filtered.length && (
        <div className="state-panel">
          <h2>No concerts found</h2>
          <p>Try a different search or filter combination.</p>
        </div>
      )}
      {listStatus === 'success' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 220px', gap: '32px', alignItems: 'start', marginTop: '24px' }}>
          <div>
            <div className="results-heading">
              <h2>All concerts</h2>
              <span className="muted">{filtered.length} available</span>
            </div>
            {filtered.length === 0 ? (
              <div className="state-panel" style={{ padding: '24px 0' }}>
                <p>No concerts match the selected filters.</p>
              </div>
            ) : (
              <div className="event-grid">
                {filtered.map((concert) => {
                  const moodTheme = concert.moodTheme || {
                    label: concert.mood || 'Happy',
                    color: '#facc15',
                    bg: 'rgba(250, 204, 21, 0.14)',
                    border: '#eab308',
                  };
                  return (
                    <article
                      className={`event-card${concert.cancelled ? ' event-card-cancelled' : ''}`}
                      key={concert.id}
                      style={{ borderTop: `4px solid ${moodTheme.border}` }}
                    >
                      <EventArtwork concert={concert} />
                      <div className="event-card-body">
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
                          {concert.cancelled && <p className="status-badge" style={{ margin: 0 }}>Cancelled</p>}
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '3px 9px',
                              borderRadius: '999px',
                              fontSize: '11px',
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              color: moodTheme.color,
                              background: moodTheme.bg,
                              border: `1px solid ${moodTheme.border}`,
                            }}
                          >
                            {moodTheme.label}
                          </span>
                        </div>
                        <p className="event-meta">
                          {concert.date} · {concert.location}
                        </p>
                        <h2>{concert.title}</h2>
                        {concert.ratingCount > 0 && (
                          <div style={{ margin: '6px 0 8px' }}>
                            <StarDisplay rating={concert.averageRating} count={concert.ratingCount} size={14} showEmptyText={false} />
                          </div>
                        )}
                        <p className="muted">
                          {concert.genre} · {concert.reservedCount}
                          {concert.capacity ? `/${concert.capacity} reserved` : ' reserved'}
                        </p>
                        <Link className="accent-button" to={`/events/${concert.id}`}>
                          View concert
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Vertical Mood Filter Bar */}
          <aside
            aria-label="Filter by mood"
            style={{
              background: '#11111d',
              border: '1px solid #29283f',
              borderRadius: '16px',
              padding: '20px',
              position: 'sticky',
              top: '24px',
            }}
          >
            <h3 style={{ margin: '0 0 14px', fontSize: '15px', color: '#f4f1eb', letterSpacing: '.04em', textTransform: 'uppercase' }}>
              Filter by Mood
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {moods.map((mood) => {
                const isSelected = selectedMood === mood;
                let moodColor = '#ffad00';
                if (mood === 'Happy') moodColor = '#facc15';
                if (mood === 'Sad') moodColor = '#38bdf8';
                if (mood === 'Angry') moodColor = '#f87171';

                return (
                  <button
                    type="button"
                    key={mood}
                    onClick={() => setSelectedMood(mood)}
                    aria-pressed={isSelected}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      border: isSelected ? `1px solid ${moodColor}` : '1px solid #36334f',
                      borderRadius: '10px',
                      color: isSelected ? '#15120b' : '#aaa6be',
                      background: isSelected ? moodColor : '#171627',
                      fontWeight: isSelected ? '700' : '500',
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {mood}
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function EventArtwork({ concert }) {
  const tint = concert.moodTheme?.tint || 'rgba(250, 204, 21, 0.30)';
  return concert.imageUrl ? (
    <div className="mood-image-container">
      <img className="event-art event-art-image" src={concert.imageUrl} alt="" />
      <span className="mood-image-tint" style={{ backgroundColor: tint }} aria-hidden="true" />
    </div>
  ) : (
    <div className="event-art" aria-hidden="true" />
  );
}
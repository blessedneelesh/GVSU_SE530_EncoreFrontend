import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useConcerts } from '../../hooks/useConcerts';
import { useAppSelector } from '../../redux/hooks';
import { apiClient } from '../../services/api/apiClient';
import { RatingModal, StarDisplay } from '../../components/StarRating';

export default function EventDetailsPage() {
  const { eventId } = useParams();
  const authUser = useAppSelector((state) => state.auth.user);
  const {
    selected: concert,
    detailStatus,
    detailError,
    retry,
    reservationStatus,
    reservationError,
    reserve,
    resetReservation,
    commentStatus,
    commentError,
    commentsStatus,
    comment,
    attendees,
    attendeesStatus,
    attendeesError,
    locationWeather,
    locationWeatherStatus,
    locationWeatherError,
    ratingStatus,
    ratingError,
    rate,
    resetRate,
  } = useConcerts(eventId);

  const [imageFailed, setImageFailed] = useState(false);
  const [activeTab, setActiveTab] = useState('about');
  const [isReservationOpen, setIsReservationOpen] = useState(false);
  const [isRatingOpen, setIsRatingOpen] = useState(false);
  const [seatCount, setSeatCount] = useState(1);
  const [commentText, setCommentText] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);

  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!isReservationOpen) return undefined;
    closeButtonRef.current?.focus();
    const handleEscape = (event) => {
      if (event.key === 'Escape' && reservationStatus !== 'loading') setIsReservationOpen(false);
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isReservationOpen, reservationStatus]);

  if (detailStatus === 'idle' || detailStatus === 'loading') {
    return <div className="state-panel" role="status" aria-live="polite"><p className="eyebrow">Encore events</p><h1>Loading concert</h1><p>Fetching the latest concert details...</p></div>;
  }
  if (detailStatus === 'error') {
    return <div className="state-panel" role="alert"><p className="eyebrow">Encore events</p><h1>Unable to load concert</h1><p>{detailError}</p><div className="event-actions event-actions-centered"><button className="accent-button" type="button" onClick={retry}>Try again</button><Link className="outline-button" to="/discover">Back to discover</Link></div></div>;
  }
  if (!concert) {
    return <div className="state-panel"><h1>Concert not found</h1><Link className="outline-button" to="/discover">Back to discover</Link></div>;
  }

  const isOwner = authUser && String(concert.ownerId) === String(authUser.id);
  const remainingSpots = concert.capacity === null ? null : Math.max(concert.capacity - concert.reservedCount, 0);
  const maxPerUser = Math.max(1, Number(concert.maxSeatsPerUser ?? concert.max_seats_per_user ?? 4));
  const maxSelectableSeats = remainingSpots === null
    ? maxPerUser
    : Math.max(1, Math.min(remainingSpots, maxPerUser));
  const clampedSeatCount = Math.min(seatCount, maxSelectableSeats);
  const availability = concert.capacity === null
    ? 'Capacity information unavailable'
    : `${concert.reservedCount} of ${concert.capacity} spots reserved`;
  const comments = Array.isArray(concert.comments) ? concert.comments : [];
  const commentCount = comments.length;
  const hasCommentText = commentText.trim().length > 0;
  const hasReserved = Boolean(
    reservationStatus === 'success'
    || (authUser && attendees.some((attendee) => String(attendee.id ?? attendee.user_id) === String(authUser.id)))
  );
  const moodTheme = concert.moodTheme || {
    label: concert.mood || 'Happy',
    color: '#facc15',
    bg: 'rgba(250, 204, 21, 0.14)',
    border: '#eab308',
    tint: 'rgba(250, 204, 21, 0.30)',
  };

  async function handleCancelShow() {
    if (concert.cancelled) return;
    try {
      setIsCancelling(true);
      await apiClient.patch(`${encodeURIComponent(concert.id)}/cancel`);
      retry();
    } catch (err) {
      const detail = err?.response?.data?.detail || err?.message || 'Failed to cancel show.';
      alert(typeof detail === 'string' ? detail : JSON.stringify(detail));
    } finally {
      setIsCancelling(false);
    }
  }

  function handleReserveSeats(event) {
    event.preventDefault();
    reserve({ seats: clampedSeatCount });
  }

  function handlePostComment(event) {
    event.preventDefault();
    const value = commentText.trim();
    if (!value || commentStatus === 'loading') return;
    comment(value);
    setCommentText('');
  }

  return (
    <article className="event-details">
      <Link className="back-link" to="/discover">← Back to discover</Link>
      <section className="event-hero" aria-labelledby="concert-title">
        <div className="event-hero-art mood-image-container" style={{ borderColor: moodTheme.border }}>
          {concert.imageUrl && !imageFailed ? (
            <>
              <img className="event-art-image" src={concert.imageUrl} alt="" onError={() => setImageFailed(true)} />
              <span className="mood-image-tint" style={{ backgroundColor: moodTheme.tint }} aria-hidden="true" />
            </>
          ) : (
            <div className="event-art" aria-hidden="true" />
          )}
          <span className="event-genre">{concert.genre}</span>
        </div>
        <div className="event-hero-copy">
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '8px' }}>
            {concert.cancelled && <p className="status-badge" style={{ margin: 0 }}>Cancelled</p>}
            <span
              style={{
                display: 'inline-block',
                padding: '4px 10px',
                borderRadius: '999px',
                fontSize: '12px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '.06em',
                color: moodTheme.color,
                background: moodTheme.bg,
                border: `1px solid ${moodTheme.border}`,
              }}
            >
              Mood: {moodTheme.label}
            </span>
            <StarDisplay rating={concert.averageRating} count={concert.ratingCount} size={16} />
          </div>
          <p className="eyebrow">Live at Encore</p>
          <h1 id="concert-title">{concert.title}</h1>
          <p className="event-lede">{concert.description}</p>
          <div className="event-facts">
            <div style={{ borderLeftColor: moodTheme.border }}>
              <span className="fact-label">When</span>
              <strong>{concert.date}</strong>
            </div>
            <div style={{ borderLeftColor: moodTheme.border }}>
              <span className="fact-label">Where</span>
              <strong>{concert.location}</strong>
              {locationWeather?.location?.googleMapsUrl && (
                <a
                  href={locationWeather.location.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'inline-block', marginTop: '6px', color: '#ffad00', fontSize: '13px', fontWeight: 700 }}
                >
                  📍 View on Google Maps ↗
                </a>
              )}
            </div>
            <div style={{ borderLeftColor: moodTheme.border }}>
              <span className="fact-label">Live Venue Weather</span>
              {locationWeatherStatus === 'loading' && <strong>Loading forecast...</strong>}
              {locationWeatherStatus === 'error' && <strong className="muted">{locationWeatherError || 'Weather unavailable'}</strong>}
              {locationWeatherStatus === 'success' && locationWeather?.weather && (
                <strong>
                  {locationWeather.weather.condition} · {locationWeather.weather.temperatureFahrenheit}°F ({locationWeather.weather.temperatureCelsius}°C)
                </strong>
              )}
            </div>
            <div style={{ borderLeftColor: moodTheme.border }}>
              <span className="fact-label">Wind & Coordinates</span>
              {locationWeatherStatus === 'success' && locationWeather ? (
                <strong>
                  Wind {locationWeather.weather.windspeedKmh} km/h
                  {locationWeather.location.latitude !== null && (
                    <span className="muted" style={{ display: 'block', fontSize: '12px', fontWeight: 400 }}>
                      ({Number(locationWeather.location.latitude).toFixed(4)}, {Number(locationWeather.location.longitude).toFixed(4)})
                    </span>
                  )}
                </strong>
              ) : (
                <strong>—</strong>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="event-booking-panel" aria-label="Concert availability and management">
        <div>
          <p className="eyebrow">{isOwner ? 'Organizer Controls' : 'Make it a night out'}</p>
          <h2>{isOwner ? 'Manage your show' : 'Reserve your spot'}</h2>
          <p className="muted">{availability}</p>
        </div>
        <div className="availability-count">
          <strong>{remainingSpots === null ? '—' : remainingSpots}</strong>
          <span>spots left</span>
        </div>
        <div className="event-actions">
          {isOwner ? (
            <>
              <Link
                className="accent-button"
                to={`/events/${concert.id}/edit`}
                style={{ cursor: 'pointer' }}
              >
                Edit show
              </Link>
              {concert.cancelled ? (
                <button
                  className="accent-button"
                  type="button"
                  disabled
                  style={{ cursor: 'not-allowed', background: '#ffad00', opacity: 0.9 }}
                >
                  Reservations closed
                </button>
              ) : (
                <button
                  className="outline-button"
                  type="button"
                  disabled={isCancelling}
                  onClick={handleCancelShow}
                  style={{
                    cursor: 'pointer',
                    borderColor: '#8b3f49',
                    color: '#ffd6d6',
                    background: 'rgba(139, 63, 73, 0.2)',
                  }}
                >
                  {isCancelling ? 'Cancelling...' : 'Cancel Show'}
                </button>
              )}
              <Link className="outline-button" to="/organizer" style={{ cursor: 'pointer' }}>Back to My Shows</Link>
            </>
          ) : (
            <>
              <button
                className="accent-button"
                type="button"
                disabled={concert.cancelled || remainingSpots === 0}
                onClick={() => { resetReservation(); setSeatCount(1); setIsReservationOpen(true); }}
                style={{ cursor: concert.cancelled || remainingSpots === 0 ? 'not-allowed' : 'pointer' }}
              >
                {concert.cancelled ? 'Reservations closed' : remainingSpots === 0 ? 'Sold out' : 'Reserve a spot'}
              </button>
              {hasReserved && (
                <button
                  className="outline-button"
                  type="button"
                  onClick={() => { resetRate(); setIsRatingOpen(true); }}
                  style={{ cursor: 'pointer', borderColor: '#ffad00', color: '#ffad00' }}
                >
                  Rate this event
                </button>
              )}
              <Link className="outline-button" to="/reservations" style={{ cursor: 'pointer' }}>View my reservations</Link>
            </>
          )}
        </div>
      </section>

      {isReservationOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && reservationStatus !== 'loading') setIsReservationOpen(false); }}>
          <section className="reservation-modal" role="dialog" aria-modal="true" aria-labelledby="reservation-title">
            <button className="modal-close" ref={closeButtonRef} type="button" aria-label="Close reservation form" disabled={reservationStatus === 'loading'} onClick={() => setIsReservationOpen(false)} style={{ cursor: 'pointer' }}>×</button>
            {reservationStatus === 'success' ? (
              <div className="reservation-success" role="status">
                <p className="eyebrow">You’re on the list</p>
                <h2 id="reservation-title">Reservation confirmed.</h2>
                <p className="muted">Your spot for {concert.title} is reserved. We’ll see you there.</p>
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '20px' }}>
                  <button
                    className="outline-button"
                    type="button"
                    onClick={() => {
                      setIsReservationOpen(false);
                      resetRate();
                      setIsRatingOpen(true);
                    }}
                    style={{ cursor: 'pointer', borderColor: '#ffad00', color: '#ffad00' }}
                  >
                    Rate this event
                  </button>
                  <button className="accent-button" type="button" onClick={() => setIsReservationOpen(false)} style={{ cursor: 'pointer', marginTop: 0 }}>Done</button>
                </div>
              </div>
            ) : (
              <>
                <div className="reservation-heading">
                  <div>
                    <p className="eyebrow">Reserve your spot</p>
                    <h2 id="reservation-title">Reserve seats</h2>
                  </div>
                  <span className="reservation-mark" aria-hidden="true">✦</span>
                </div>
                <div className="reservation-event-summary">
                  <strong>{concert.title}</strong>
                  <span>{concert.date}</span>
                  <span>{concert.location}</span>
                </div>
                {reservationError && <p className="form-error" role="alert">{reservationError}</p>}
                <form className="reservation-form" onSubmit={handleReserveSeats} autoComplete="off">
                  <fieldset className="seat-selection">
                    <legend>How many seats?</legend>
                    <div className="seat-slider-container">
                      <div className="seat-slider-header">
                        <label htmlFor="seat-count-slider" className="muted">Select tickets</label>
                        <strong className="seat-slider-value">
                          {clampedSeatCount} {clampedSeatCount === 1 ? 'seat' : 'seats'}
                        </strong>
                      </div>
                      <input
                        id="seat-count-slider"
                        className="seat-slider"
                        type="range"
                        min={1}
                        max={maxSelectableSeats}
                        step={1}
                        value={clampedSeatCount}
                        disabled={maxSelectableSeats <= 1 || reservationStatus === 'loading'}
                        onChange={(event) => setSeatCount(Number(event.target.value))}
                      />
                      <div className="seat-slider-bounds">
                        <span>1</span>
                        <span>{maxSelectableSeats}</span>
                      </div>
                    </div>
                    <p className="seat-availability">
                      {remainingSpots === null
                        ? `Max ${maxPerUser} per user`
                        : `${remainingSpots} ${remainingSpots === 1 ? 'seat' : 'seats'} available · max ${maxPerUser} per user`}
                    </p>
                  </fieldset>
                  <div className="reservation-actions">
                    <button className="outline-button" type="button" disabled={reservationStatus === 'loading'} onClick={() => setIsReservationOpen(false)} style={{ cursor: 'pointer' }}>Cancel</button>
                    <button className="accent-button" type="submit" disabled={reservationStatus === 'loading'} style={{ cursor: 'pointer' }}>
                      {reservationStatus === 'loading' ? 'Reserving...' : `Confirm ${clampedSeatCount} seat${clampedSeatCount === 1 ? '' : 's'}`}
                    </button>
                  </div>
                </form>
              </>
            )}
          </section>
        </div>
      )}

      {isRatingOpen && (
        <RatingModal
          title={concert.title}
          averageRating={concert.averageRating}
          ratingCount={concert.ratingCount}
          initialRating={concert.userRating}
          status={ratingStatus}
          error={ratingError}
          onSubmit={(score) => rate(concert.id, score)}
          onClose={() => { resetRate(); setIsRatingOpen(false); }}
        />
      )}

      <section className="event-information" aria-label="Concert information">
        <div className="event-tabs" role="tablist" aria-label="Concert details">
          {[
            ['about', 'About'],
            ['attendees', 'Attendees'],
            ['comments', `Comments (${commentCount})`],
          ].map(([tabId, label]) => (
            <button
              className={`event-tab${activeTab === tabId ? ' active' : ''}`}
              id={`${tabId}-tab`}
              key={tabId}
              role="tab"
              aria-controls={`${tabId}-panel`}
              aria-selected={activeTab === tabId}
              type="button"
              onClick={() => setActiveTab(tabId)}
              style={{ cursor: 'pointer' }}
            >
              {label}
            </button>
          ))}
        </div>
        {activeTab === 'about' && (
          <div className="event-description" id="about-panel" role="tabpanel" aria-labelledby="about-tab" tabIndex="0">
            <p className="eyebrow">About this event</p>
            <h2>Good times are better shared.</h2>
            <p>{concert.description}</p>
          </div>
        )}
        {activeTab === 'attendees' && (
          <div className={`event-tab-panel${attendeesStatus === 'success' && attendees.length === 0 ? ' attendees-empty-panel' : ''}`} id="attendees-panel" role="tabpanel" aria-labelledby="attendees-tab" tabIndex="0">
            {attendeesStatus === 'loading' ? <p className="muted" role="status">Loading attendees...</p> : null}
            {attendeesStatus === 'error' ? <p className="form-error" role="alert">{attendeesError}</p> : null}
            {attendeesStatus === 'success' && attendees.length === 0 ? (
              <p className="muted">No attendees yet. Be the first to reserve.</p>
            ) : null}
            {attendees.length > 0 && (
              <div className="attendee-list" aria-label="Attendees who booked tickets">
                {attendees.map((attendee) => (
                  <div className="attendee-row" key={attendee.id ?? attendee.name}>
                    <span className="attendee-avatar" aria-hidden="true">{attendee.name.charAt(0).toUpperCase()}</span>
                    <strong>{attendee.name.charAt(0).toUpperCase() + attendee.name.slice(1)}</strong>
                    <span className="muted">{attendee.seats} {attendee.seats === 1 ? 'seat' : 'seats'}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {activeTab === 'comments' && (
          <div className="event-tab-panel comments-panel" id="comments-panel" role="tabpanel" aria-labelledby="comments-tab" tabIndex="0">
            <p className="eyebrow">Community</p>
            <h2>Join the conversation.</h2>
            {commentsStatus === 'loading' ? (
              <p className="muted comments-empty" role="status">Loading comments...</p>
            ) : comments.length === 0 ? (
              <p className="muted comments-empty">no comments yet. Start the converation</p>
            ) : (
              <div className="comments-list" aria-label="Show comments">
                {comments.map((item, index) => {
                  const text = typeof item === 'string'
                    ? item
                    : item.text ?? item.comment ?? item.content ?? item.body ?? '';
                  return (
                    <article className="comment-card" key={item.id ?? `${text}-${index}`}>
                      <div className="comment-card-heading">
                        <strong>{item.username ?? item.author_name ?? item.authorName ?? item.user?.name ?? 'Encore guest'}</strong>
                        {item.created_at && <time dateTime={item.created_at}>{new Date(item.created_at).toLocaleDateString()}</time>}
                      </div>
                      <p>{text}</p>
                    </article>
                  );
                })}
              </div>
            )}
            <form className="comment-form" onSubmit={handlePostComment} autoComplete="off">
              <label htmlFor="show-comment">Share your thoughts</label>
              <textarea
                id="show-comment"
                autoComplete="off"
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
                placeholder="Write a comment..."
                rows="4"
                maxLength="1000"
                disabled={commentStatus === 'loading'}
              />
              {commentError && <p className="form-error" role="alert">{commentError}</p>}
              <div className="comment-form-footer">
                <span>{commentText.length}/1000</span>
                <button className="accent-button" type="submit" disabled={!hasCommentText || commentStatus === 'loading'} style={{ cursor: !hasCommentText || commentStatus === 'loading' ? 'not-allowed' : 'pointer' }}>
                  {commentStatus === 'loading' ? 'Posting...' : 'Post comment'}
                </button>
              </div>
            </form>
          </div>
        )}
      </section>
    </article>
  );
}
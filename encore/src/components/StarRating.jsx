import { useEffect, useId, useRef, useState } from 'react';

const STAR_PATH = 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z';

function StarIcon({ fillPercent = 0, size = 18 }) {
  const gradientId = useId();
  const clamped = Math.max(0, Math.min(100, fillPercent));

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="star-svg"
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset={`${clamped}%`} stopColor="#ffad00" />
          <stop offset={`${clamped}%`} stopColor="#36334f" />
        </linearGradient>
      </defs>
      <path
        d={STAR_PATH}
        fill={`url(#${gradientId})`}
        stroke={clamped > 0 ? '#ffad00' : '#4b4766'}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function formatRatingNumber(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '0';
  return String(parseFloat(Number(value).toFixed(2)));
}

export function StarDisplay({ rating, count = 0, size = 16, showEmptyText = true }) {
  const hasRatings = count > 0 && rating !== null && rating !== undefined;
  const numericRating = hasRatings ? Number(rating) : 0;

  return (
    <div
      className="star-display"
      aria-label={
        hasRatings
          ? `Average rating ${formatRatingNumber(numericRating)} out of 5 from ${count} ${count === 1 ? 'rating' : 'ratings'}`
          : 'No ratings yet'
      }
    >
      <span className="star-display-icons" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((starIndex) => {
          const fill = Math.max(0, Math.min(1, numericRating - (starIndex - 1))) * 100;
          return <StarIcon key={starIndex} fillPercent={fill} size={size} />;
        })}
      </span>
      {hasRatings ? (
        <span className="star-display-text">
          <strong>{formatRatingNumber(numericRating)}</strong>
          <span className="muted"> ({count} {count === 1 ? 'rating' : 'ratings'})</span>
        </span>
      ) : (
        showEmptyText && <span className="star-display-text muted">No ratings yet</span>
      )}
    </div>
  );
}

export function StarRatingInput({ value, onChange, disabled = false }) {
  const [hoverValue, setHoverValue] = useState(null);
  const displayValue = hoverValue !== null ? hoverValue : value;

  return (
    <div className="star-input-wrapper">
      <div className="star-input-row" onMouseLeave={() => setHoverValue(null)}>
        <button
          type="button"
          className={`star-zero-btn${value === 0 ? ' active' : ''}`}
          disabled={disabled}
          onClick={() => onChange(0)}
          onMouseEnter={() => setHoverValue(0)}
          aria-label="0 stars"
          aria-pressed={value === 0}
        >
          0
        </button>
        <div className="star-picker-stars" role="group" aria-label="Select star rating from 0 to 5 in half-star steps">
          {[1, 2, 3, 4, 5].map((starIndex) => {
            const halfVal = starIndex - 0.5;
            const fullVal = starIndex;
            const fill = Math.max(0, Math.min(1, displayValue - (starIndex - 1))) * 100;
            return (
              <div className="star-picker-cell" key={starIndex}>
                <StarIcon fillPercent={fill} size={36} />
                <button
                  type="button"
                  className="star-hit star-hit-left"
                  disabled={disabled}
                  aria-label={`${halfVal} stars`}
                  onMouseEnter={() => setHoverValue(halfVal)}
                  onFocus={() => setHoverValue(halfVal)}
                  onBlur={() => setHoverValue(null)}
                  onClick={() => onChange(halfVal)}
                />
                <button
                  type="button"
                  className="star-hit star-hit-right"
                  disabled={disabled}
                  aria-label={`${fullVal} ${fullVal === 1 ? 'star' : 'stars'}`}
                  onMouseEnter={() => setHoverValue(fullVal)}
                  onFocus={() => setHoverValue(fullVal)}
                  onBlur={() => setHoverValue(null)}
                  onClick={() => onChange(fullVal)}
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="star-input-slider-row">
        <input
          type="range"
          className="seat-slider"
          aria-label="Fine-tune star rating"
          min={0}
          max={5}
          step={0.5}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <div className="star-input-readout">
          <span className="muted">Selected rating</span>
          <strong>{formatRatingNumber(displayValue)} / 5</strong>
        </div>
      </div>
    </div>
  );
}

export function RatingModal({
  title,
  averageRating,
  ratingCount,
  initialRating,
  status,
  error,
  onSubmit,
  onClose,
}) {
  const [selectedRating, setSelectedRating] = useState(
    initialRating !== null && initialRating !== undefined ? Number(initialRating) : 0,
  );
  const closeButtonRef = useRef(null);

  useEffect(() => {
    closeButtonRef.current?.focus();
    const handleEscape = (event) => {
      if (event.key === 'Escape' && status !== 'loading') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [status, onClose]);

  const handleFormSubmit = (event) => {
    event.preventDefault();
    onSubmit(selectedRating);
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && status !== 'loading') onClose();
      }}
    >
      <section className="reservation-modal" role="dialog" aria-modal="true" aria-labelledby="rating-modal-title">
        <button
          className="modal-close"
          ref={closeButtonRef}
          type="button"
          aria-label="Close rating dialog"
          disabled={status === 'loading'}
          onClick={onClose}
        >
          ×
        </button>

        {status === 'success' ? (
          <div className="reservation-success" role="status">
            <p className="eyebrow">Thank you</p>
            <h2 id="rating-modal-title">Rating saved.</h2>
            <p className="muted">You rated {title} {formatRatingNumber(selectedRating)} / 5 stars.</p>
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '14px' }}>
              <StarDisplay rating={averageRating} count={ratingCount} size={20} />
            </div>
            <button className="accent-button" type="button" onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="reservation-heading">
              <div>
                <p className="eyebrow">Share your experience</p>
                <h2 id="rating-modal-title">Rate this event</h2>
              </div>
              <span className="reservation-mark" aria-hidden="true">★</span>
            </div>

            <div className="reservation-event-summary">
              <strong>{title}</strong>
              <div style={{ marginTop: '6px' }}>
                <StarDisplay rating={averageRating} count={ratingCount} size={16} />
              </div>
            </div>

            {error && <p className="form-error" role="alert">{error}</p>}

            <form className="reservation-form" onSubmit={handleFormSubmit}>
              <fieldset className="seat-selection">
                <legend>Choose 0 to 5 stars (half-stars allowed)</legend>
                <StarRatingInput
                  value={selectedRating}
                  onChange={setSelectedRating}
                  disabled={status === 'loading'}
                />
              </fieldset>
              <div className="reservation-actions">
                <button
                  className="outline-button"
                  type="button"
                  disabled={status === 'loading'}
                  onClick={onClose}
                >
                  Cancel
                </button>
                <button
                  className="accent-button"
                  type="submit"
                  disabled={status === 'loading'}
                >
                  {status === 'loading' ? 'Saving...' : 'Submit Rating'}
                </button>
              </div>
            </form>
          </>
        )}
      </section>
    </div>
  );
}

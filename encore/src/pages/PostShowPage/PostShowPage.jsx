import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useConcerts } from '../../hooks/useConcerts';
import { MOOD_THEMES } from '../../services/concerts/concerts.mappers';

const initialForm = {
  title: '', venue: '', city: '', state: '', date: '', time: '',
  capacity: '150', max_seats_per_user: '4', genre: 'Indie Rock', mood: 'Happy', description: '', image_url: '',
};

const genres = ['Indie Rock', 'Rock', 'Psychedelic Rock', 'Electronic', 'Blues Rock', 'Jazz', 'Shoegaze', 'Folk', 'Post-Rock', 'Indie Pop', 'Hip-Hop', 'Country', 'Metal', 'Pop', 'R&B', 'Classical', 'Comedy', 'Theater', 'Other'];
const moods = ['Sad', 'Angry', 'Happy'];

function fileToCompressedDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('The selected file is not a valid image.'));
      img.onload = () => {
        const maxWidth = 1200;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function PostShowPage() {
  const { eventId } = useParams();
  const isEditing = Boolean(eventId);
  const navigate = useNavigate();
  const {
    selected,
    detailStatus,
    detailError,
    retry,
    createStatus,
    createError,
    createdConcert,
    create,
    resetCreate,
    updateStatus,
    updateError,
    update,
    resetUpdate,
  } = useConcerts(eventId);
  const [form, setForm] = useState(initialForm);
  const [populatedId, setPopulatedId] = useState(null);
  const [imageError, setImageError] = useState('');
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    resetCreate();
    resetUpdate();
    setImageError('');
    if (!isEditing) {
      setForm(initialForm);
      setPopulatedId(null);
    }
  }, [isEditing, eventId, resetCreate, resetUpdate]);

  useEffect(() => {
    if (isEditing && selected && String(selected.id) === String(eventId) && populatedId !== String(eventId)) {
      setForm({
        title: selected.title ?? '',
        venue: selected.venue ?? '',
        city: selected.city ?? '',
        state: selected.state ?? '',
        date: selected.rawDate || '',
        time: selected.rawTime || '',
        capacity: String(selected.capacity ?? 150),
        max_seats_per_user: String(selected.maxSeatsPerUser ?? selected.max_seats_per_user ?? 4),
        genre: selected.genre || 'Indie Rock',
        mood: selected.mood || 'Happy',
        description: selected.description === 'No description is available for this concert.' ? '' : (selected.description ?? ''),
        image_url: selected.imageUrl ?? selected.image_url ?? '',
      });
      setPopulatedId(String(eventId));
    }
  }, [isEditing, selected, eventId, populatedId]);

  const updateField = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleImageFile = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setImageError('Please select an image file (JPG, PNG, WebP, or GIF).');
      return;
    }
    try {
      setImageError('');
      const dataUrl = await fileToCompressedDataUrl(file);
      setForm((current) => ({ ...current, image_url: dataUrl }));
    } catch (err) {
      setImageError(err.message || 'Could not process the selected image.');
    }
  };

  const handleFileInputChange = (event) => {
    const file = event.target.files?.[0];
    handleImageFile(file);
    event.target.value = '';
  };

  const handleImageUrlChange = (event) => {
    setImageError('');
    setForm((current) => ({ ...current, image_url: event.target.value }));
  };

  const handleClearImage = () => {
    setImageError('');
    setForm((current) => ({ ...current, image_url: '' }));
  };

  const submit = (event) => {
    event.preventDefault();
    const payload = {
      ...form,
      date: `${form.date}T${form.time}`,
      time: form.time,
      capacity: Number(form.capacity),
      max_seats_per_user: Number(form.max_seats_per_user),
      mood: form.mood,
      description: form.description || '',
      genre: form.genre || 'Other',
      image_url: form.image_url.trim() || null,
    };
    if (isEditing) {
      update(eventId, payload);
    } else {
      create(payload);
    }
  };

  if (isEditing && (detailStatus === 'idle' || detailStatus === 'loading') && populatedId !== String(eventId)) {
    return (
      <div className="state-panel" role="status" aria-live="polite">
        <p className="eyebrow">Encore events</p>
        <h1>Loading show</h1>
        <p>Fetching your show details...</p>
      </div>
    );
  }

  if (isEditing && detailStatus === 'error') {
    return (
      <div className="state-panel" role="alert">
        <p className="eyebrow">Encore events</p>
        <h1>Unable to load show</h1>
        <p>{detailError}</p>
        <div className="event-actions event-actions-centered">
          <button className="accent-button" type="button" onClick={retry}>Try again</button>
          <Link className="outline-button" to="/organizer">Back to My Shows</Link>
        </div>
      </div>
    );
  }

  const activeError = isEditing ? updateError : createError;
  const activeStatus = isEditing ? updateStatus : createStatus;
  const minCapacity = isEditing && selected?.reservedCount ? Math.max(1, Number(selected.reservedCount)) : 1;
  const genreOptions = form.genre && !genres.includes(form.genre) ? [form.genre, ...genres] : genres;

  return (
    <div className="encore-page post-show-page">
      {isEditing && (
        <Link className="back-link" to={`/events/${eventId}`}>← Back to show</Link>
      )}
      <div className="post-show-heading">
        <h1>{isEditing ? 'Edit Show' : 'Post a Show'}</h1>
        <p className="muted">
          {isEditing
            ? 'Update the details for your event.'
            : 'Publish your event so fans can find it and reserve seats.'}
        </p>
      </div>
      <form className="show-form show-form-card" onSubmit={submit} autoComplete="off">
        <div className="cover-upload">
          <div className="cover-upload-header">
            <label htmlFor="show-image">Cover Image</label>
            {form.image_url && (
              <button className="cover-remove-button" type="button" onClick={handleClearImage}>
                Remove image
              </button>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            aria-label="Upload cover image"
            onChange={handleFileInputChange}
          />
          <div
            className={`cover-preview${form.image_url ? ' has-image' : ''}${isDraggingImage ? ' dragging' : ''}`}
            role="button"
            tabIndex={0}
            aria-label={form.image_url ? 'Change cover image' : 'Upload cover image'}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(event) => {
              event.preventDefault();
              setIsDraggingImage(true);
            }}
            onDragLeave={() => setIsDraggingImage(false)}
            onDrop={(event) => {
              event.preventDefault();
              setIsDraggingImage(false);
              handleImageFile(event.dataTransfer.files?.[0]);
            }}
          >
            {form.image_url ? (
              <>
                <img
                  className="cover-preview-img"
                  src={form.image_url}
                  alt="Show cover preview"
                  onLoad={() => setImageError('')}
                  onError={() => setImageError('Could not load image from this URL. Make sure it is a direct image link.')}
                />
                <span
                  className="mood-image-tint"
                  style={{ backgroundColor: (MOOD_THEMES[form.mood] || MOOD_THEMES.Happy).tint }}
                  aria-hidden="true"
                />
              </>
            ) : (
              <div className="cover-preview-placeholder">
                <span aria-hidden="true">＋</span>
                <p>Click to upload an image or drag &amp; drop</p>
              </div>
            )}
          </div>
          <input
            id="show-image"
            className="dark-input"
            type="text"
            autoComplete="off"
            value={form.image_url.startsWith('data:') ? '' : form.image_url}
            onChange={handleImageUrlChange}
            placeholder={
              form.image_url.startsWith('data:')
                ? 'Uploaded image active — paste an image URL to replace it'
                : 'Or paste an image URL (https://...)'
            }
          />
          {imageError && <p className="form-error" role="alert" style={{ margin: 0 }}>{imageError}</p>}
        </div>
        <div className="show-form-field">
          <label htmlFor="show-title">Show Title</label>
          <input id="show-title" className="dark-input" autoComplete="off" value={form.title} onChange={updateField('title')} placeholder="e.g. Midnight Atlas" required />
        </div>
        <div className="form-grid">
          <div className="show-form-field"><label htmlFor="show-venue">Venue</label><input id="show-venue" className="dark-input" autoComplete="nope" value={form.venue} onChange={updateField('venue')} placeholder="e.g. The Chapel" required /></div>
          <div className="show-form-field"><label htmlFor="show-genre">Genre</label><select id="show-genre" className="dark-input" value={form.genre} onChange={updateField('genre')}>{genreOptions.map((genre) => <option key={genre}>{genre}</option>)}</select></div>
        </div>
        <div className="form-grid">
          <div className="show-form-field"><label htmlFor="show-mood">Mood</label><select id="show-mood" className="dark-input" value={form.mood} onChange={updateField('mood')} required>{moods.map((mood) => <option key={mood}>{mood}</option>)}</select></div>
        </div>
        <div className="form-grid">
          <div className="show-form-field"><label htmlFor="show-city">City</label><input id="show-city" className="dark-input" autoComplete="nope" value={form.city} onChange={updateField('city')} placeholder="San Francisco" required /></div>
          <div className="show-form-field"><label htmlFor="show-state">State / Region</label><input id="show-state" className="dark-input" autoComplete="nope" value={form.state} onChange={updateField('state')} placeholder="CA" required /></div>
        </div>
        <div className="form-grid">
          <div className="show-form-field"><label htmlFor="show-date">Date</label><input id="show-date" className="dark-input" type="date" autoComplete="off" value={form.date} onChange={updateField('date')} required /></div>
          <div className="show-form-field"><label htmlFor="show-time">Doors / Start Time</label><input id="show-time" className="dark-input" type="time" autoComplete="off" value={form.time} onChange={updateField('time')} required /></div>
        </div>
        <div className="show-form-field"><label htmlFor="show-description">Description</label><textarea id="show-description" className="dark-input" rows="4" autoComplete="off" value={form.description} onChange={updateField('description')} placeholder="Tell people about the show — artists, vibe, what to expect..." /></div>
        <div className="form-grid">
          <div className="show-form-field">
            <label htmlFor="show-capacity">Seat Capacity</label>
            <input id="show-capacity" className="dark-input" type="number" min={minCapacity} autoComplete="off" value={form.capacity} onChange={updateField('capacity')} required />
            <p className="field-hint">Total seats available for the show</p>
          </div>
          <div className="show-form-field">
            <label htmlFor="show-max-per-user">Max Reservation per User</label>
            <input
              id="show-max-per-user"
              className="dark-input"
              type="number"
              min="1"
              max={Number(form.capacity) > 0 ? Number(form.capacity) : undefined}
              autoComplete="off"
              value={form.max_seats_per_user}
              onChange={updateField('max_seats_per_user')}
              required
            />
            <p className="field-hint">Maximum seats a single user can reserve</p>
          </div>
        </div>
        {activeError && <p className="form-error" role="alert">{activeError}</p>}
        {activeStatus === 'success' ? (
          <div className="show-success" role="status">
            <h2>{isEditing ? 'Your show has been updated.' : 'Your show is live.'}</h2>
            <p className="muted">
              {isEditing
                ? 'Your event changes have been saved to Encore.'
                : 'Your event has been published to Encore.'}
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '12px' }}>
              {isEditing ? (
                <>
                  <button className="accent-button" type="button" onClick={() => navigate(`/events/${eventId}`)}>View Show</button>
                  <button className="outline-button" type="button" onClick={() => navigate('/organizer')}>View My Shows</button>
                </>
              ) : (
                <>
                  <button className="accent-button" type="button" onClick={() => navigate('/organizer')}>View My Shows</button>
                  {createdConcert?.id && (
                    <button className="outline-button" type="button" onClick={() => navigate(`/events/${createdConcert.id}/edit`)}>Edit show</button>
                  )}
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="show-form-actions">
            <button
              className="outline-button"
              type="button"
              onClick={() => navigate(isEditing ? `/events/${eventId}` : '/organizer')}
            >
              Cancel
            </button>
            <button className="accent-button" type="submit" disabled={activeStatus === 'loading'}>
              {activeStatus === 'loading'
                ? (isEditing ? 'Saving...' : 'Publishing...')
                : (isEditing ? 'Save Changes' : 'Publish Show')}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}

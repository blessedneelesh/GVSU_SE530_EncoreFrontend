import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import {
  changePassword,
  deleteAccount,
  resetDeleteAccount,
  resetPasswordChange,
  resetProfileUpdate,
  updateProfile,
} from '../../redux/auth/auth.actions';
import { selectAuth } from '../../redux/auth/auth.selectors';
import { validatePassword } from '../../utils/passwordValidation';

export default function EditProfilePage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const {
    user,
    profileStatus,
    profileError,
    passwordStatus,
    passwordError,
    deleteStatus,
    deleteError,
  } = useAppSelector(selectAuth);

  const [form, setForm] = useState({
    name: user?.name || '',
    username: user?.username || '',
    email: user?.email || '',
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [localPasswordError, setLocalPasswordError] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const newPasswordCheck = validatePassword(passwordForm.newPassword);

  useEffect(() => {
    dispatch(resetProfileUpdate());
    dispatch(resetPasswordChange());
    dispatch(resetDeleteAccount());
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        username: user.username || '',
        email: user.email || '',
      });
    }
  }, [user]);

  useEffect(() => {
    if (passwordStatus === 'success') {
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    }
  }, [passwordStatus]);

  const updateField = (field) => (event) => {
    if (profileStatus === 'success') {
      dispatch(resetProfileUpdate());
    }
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const updatePasswordField = (field) => (event) => {
    if (passwordStatus === 'success' || passwordStatus === 'error') {
      dispatch(resetPasswordChange());
    }
    if (localPasswordError) {
      setLocalPasswordError('');
    }
    setPasswordForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleProfileSubmit = (event) => {
    event.preventDefault();
    dispatch(updateProfile({
      name: form.name.trim(),
      username: form.username.trim(),
      email: form.email.trim(),
    }));
  };

  const handlePasswordSubmit = (event) => {
    event.preventDefault();
    if (!newPasswordCheck.valid) {
      setLocalPasswordError(newPasswordCheck.message);
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setLocalPasswordError('New password and confirmation do not match.');
      return;
    }
    setLocalPasswordError('');
    dispatch(changePassword({
      current_password: passwordForm.currentPassword,
      new_password: passwordForm.newPassword,
    }));
  };

  const handleDeleteAccount = () => {
    dispatch(deleteAccount());
  };

  const activePasswordError = localPasswordError || passwordError;

  return (
    <div className="encore-page post-show-page">
      <div className="post-show-heading">
        <p className="eyebrow">Account settings</p>
        <h1>Edit Profile</h1>
        <p className="muted">Update your account details, change your password, or delete your account.</p>
      </div>

      <form className="show-form show-form-card" onSubmit={handleProfileSubmit} autoComplete="off">
        <div className="show-form-field">
          <label htmlFor="profile-name">Name</label>
          <input
            id="profile-name"
            className="dark-input"
            type="text"
            value={form.name}
            onChange={updateField('name')}
            placeholder="Your full name"
            maxLength={100}
            required
          />
        </div>
        <div className="show-form-field">
          <label htmlFor="profile-username">Username</label>
          <input
            id="profile-username"
            className="dark-input"
            type="text"
            value={form.username}
            onChange={updateField('username')}
            placeholder="e.g. concert_fan"
            minLength={3}
            maxLength={50}
            pattern="[A-Za-z0-9_]+"
            title="3 to 50 characters: letters, numbers, and underscores only."
            required
          />
          <p className="field-hint">3–50 characters, letters, numbers, and underscores only.</p>
        </div>
        <div className="show-form-field">
          <label htmlFor="profile-email">Email Address</label>
          <input
            id="profile-email"
            className="dark-input"
            type="email"
            value={form.email}
            onChange={updateField('email')}
            placeholder="you@example.com"
            required
          />
        </div>
        {profileError && <p className="form-error" role="alert">{profileError}</p>}
        {profileStatus === 'success' && (
          <div className="show-success" role="status">
            <h2>Profile updated.</h2>
            <p className="muted">Your account information has been saved.</p>
          </div>
        )}
        <div className="show-form-actions">
          <button
            className="outline-button"
            type="button"
            onClick={() => navigate(-1)}
          >
            Back
          </button>
          <button
            className="accent-button"
            type="submit"
            disabled={profileStatus === 'loading'}
          >
            {profileStatus === 'loading' ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>

      <form
        className="show-form show-form-card"
        style={{ marginTop: '24px' }}
        onSubmit={handlePasswordSubmit}
        autoComplete="off"
      >
        <div>
          <p className="eyebrow" style={{ margin: '0 0 6px' }}>Security</p>
          <h2 style={{ margin: 0 }}>Change Password</h2>
        </div>
        <div className="show-form-field">
          <label htmlFor="current-password">Current Password</label>
          <input
            id="current-password"
            className="dark-input"
            type="password"
            value={passwordForm.currentPassword}
            onChange={updatePasswordField('currentPassword')}
            placeholder="Enter your current password"
            required
          />
        </div>
        <div className="show-form-field">
          <label htmlFor="new-password">New Password</label>
          <input
            id="new-password"
            className="dark-input"
            type="password"
            value={passwordForm.newPassword}
            onChange={updatePasswordField('newPassword')}
            placeholder="Enter a new password"
            minLength={8}
            maxLength={128}
            required
          />
          <ul className="password-rules" aria-label="Password requirements">
            {newPasswordCheck.results.map((rule) => (
              <li key={rule.key} className={rule.met ? 'met' : ''}>
                <span aria-hidden="true">{rule.met ? '✓' : '○'}</span>
                {rule.label}
              </li>
            ))}
          </ul>
        </div>
        <div className="show-form-field">
          <label htmlFor="confirm-password">Confirm New Password</label>
          <input
            id="confirm-password"
            className="dark-input"
            type="password"
            value={passwordForm.confirmPassword}
            onChange={updatePasswordField('confirmPassword')}
            placeholder="Re-enter your new password"
            minLength={8}
            maxLength={128}
            required
          />
        </div>
        {activePasswordError && <p className="form-error" role="alert">{activePasswordError}</p>}
        {passwordStatus === 'success' && (
          <div className="show-success" role="status">
            <h2>Password updated.</h2>
            <p className="muted">Your new password is now active.</p>
          </div>
        )}
        <div className="show-form-actions">
          <button
            className="outline-button"
            type="button"
            onClick={() => {
              setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
              setLocalPasswordError('');
              dispatch(resetPasswordChange());
            }}
          >
            Clear
          </button>
          <button
            className="accent-button"
            type="submit"
            disabled={passwordStatus === 'loading'}
          >
            {passwordStatus === 'loading' ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>

      <section
        className="show-form show-form-card"
        style={{ marginTop: '24px', borderColor: '#8b3f49' }}
        aria-labelledby="delete-account-heading"
      >
        <div>
          <p className="eyebrow" style={{ margin: '0 0 6px', color: '#f87171' }}>Danger Zone</p>
          <h2 id="delete-account-heading" style={{ margin: '0 0 8px' }}>Delete Account</h2>
          <p className="muted" style={{ margin: 0 }}>
            Permanently delete your Encore account and remove your registration, reservations, comments, and posted shows from the database. This action cannot be undone.
          </p>
        </div>
        {deleteError && <p className="form-error" role="alert">{deleteError}</p>}
        {confirmingDelete ? (
          <div style={{ display: 'grid', gap: '12px' }}>
            <p style={{ margin: 0, color: '#ffd6d6', fontWeight: 600 }}>
              Are you sure you want to permanently delete your account?
            </p>
            <div className="show-form-actions">
              <button
                className="outline-button"
                type="button"
                disabled={deleteStatus === 'loading'}
                onClick={() => {
                  setConfirmingDelete(false);
                  dispatch(resetDeleteAccount());
                }}
              >
                Cancel
              </button>
              <button
                className="outline-button"
                type="button"
                disabled={deleteStatus === 'loading'}
                onClick={handleDeleteAccount}
                style={{
                  cursor: deleteStatus === 'loading' ? 'not-allowed' : 'pointer',
                  borderColor: '#dc2626',
                  color: '#ffd6d6',
                  background: '#7f1d1d',
                  fontWeight: 700,
                }}
              >
                {deleteStatus === 'loading' ? 'Deleting...' : 'Yes, Delete My Account'}
              </button>
            </div>
          </div>
        ) : (
          <div>
            <button
              className="outline-button"
              type="button"
              onClick={() => setConfirmingDelete(true)}
              style={{
                cursor: 'pointer',
                borderColor: '#8b3f49',
                color: '#ffd6d6',
                background: 'rgba(139, 63, 73, 0.2)',
                fontWeight: 700,
              }}
            >
              Delete Account
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

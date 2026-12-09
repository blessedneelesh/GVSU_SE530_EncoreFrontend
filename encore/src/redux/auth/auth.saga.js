import { call, put, takeLatest } from 'redux-saga/effects';
import { apiClient } from '../../services/api/apiClient';
import { authApi } from '../../services/auth/auth.api';
import { AUTH_ACTIONS } from './auth.constants';

function getAuthErrorMessage(error) {
  const detail = error?.response?.data?.detail;
  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg || 'Invalid input').join(', ');
  }
  return detail
    || error?.response?.data?.message
    || error?.message
    || 'Authentication failed. Please check your details and try again.';
}

function* loginWorker(action) {
  try {
    const response = yield call(authApi.login, action.payload);
    const accessToken = response.access_token || response.access || response.accessToken || response.token;
    const refreshToken = response.refresh_token || response.refresh || response.refreshToken || null;

    if (!accessToken) {
      throw new Error('The login response did not include an access token.');
    }

    let user = response.user || null;
    try {
      user = yield call(authApi.getCurrentUser, accessToken);
    } catch (profileError) {
      if (!user) throw profileError;
    }
    const auth = { accessToken, refreshToken, user };
    // Clear any stale localStorage auth so sessionStorage is the single source of truth per tab
    localStorage.removeItem('encoreAuth');
    sessionStorage.setItem('encoreAuth', JSON.stringify(auth));
    yield put({ type: AUTH_ACTIONS.LOGIN_SUCCESS, payload: auth });
  } catch (error) {
    yield put({ type: AUTH_ACTIONS.LOGIN_FAILURE, payload: getAuthErrorMessage(error) });
  }
}

function* registerWorker(action) {
  try {
    const { name, username, email, password } = action.payload;
    const user = yield call(authApi.register, { name, username, email, password });
    yield put({ type: AUTH_ACTIONS.REGISTER_SUCCESS, payload: user });
    // Automatically sign the user in after account creation
    yield call(loginWorker, { payload: { email, password } });
  } catch (error) {
    yield put({ type: AUTH_ACTIONS.REGISTER_FAILURE, payload: getAuthErrorMessage(error) });
  }
}

function* updateProfileWorker(action) {
  try {
    const response = yield call([apiClient, apiClient.patch], '../users/me', action.payload);
    const updatedUser = response.data;
    const rawAuth = sessionStorage.getItem('encoreAuth');
    if (rawAuth) {
      try {
        const storedAuth = JSON.parse(rawAuth);
        sessionStorage.setItem('encoreAuth', JSON.stringify({ ...storedAuth, user: updatedUser }));
      } catch {
        // Ignore malformed storage
      }
    }
    yield put({ type: AUTH_ACTIONS.UPDATE_PROFILE_SUCCESS, payload: updatedUser });
  } catch (error) {
    yield put({ type: AUTH_ACTIONS.UPDATE_PROFILE_FAILURE, payload: getAuthErrorMessage(error) });
  }
}

function* changePasswordWorker(action) {
  try {
    yield call([apiClient, apiClient.put], '../users/me/password', action.payload);
    yield put({ type: AUTH_ACTIONS.CHANGE_PASSWORD_SUCCESS });
  } catch (error) {
    yield put({ type: AUTH_ACTIONS.CHANGE_PASSWORD_FAILURE, payload: getAuthErrorMessage(error) });
  }
}

function* deleteAccountWorker() {
  try {
    yield call([apiClient, apiClient.delete], '../users/me');
    yield call([sessionStorage, 'removeItem'], 'encoreAuth');
    yield call([localStorage, 'removeItem'], 'encoreAuth');
    yield put({ type: AUTH_ACTIONS.DELETE_ACCOUNT_SUCCESS });
  } catch (error) {
    yield put({ type: AUTH_ACTIONS.DELETE_ACCOUNT_FAILURE, payload: getAuthErrorMessage(error) });
  }
}

function* logoutWorker() {
  yield call([sessionStorage, 'removeItem'], 'encoreAuth');
  yield call([localStorage, 'removeItem'], 'encoreAuth');
}

export default function* authSaga() {
  yield takeLatest(AUTH_ACTIONS.LOGIN, loginWorker);
  yield takeLatest(AUTH_ACTIONS.REGISTER, registerWorker);
  yield takeLatest(AUTH_ACTIONS.UPDATE_PROFILE, updateProfileWorker);
  yield takeLatest(AUTH_ACTIONS.CHANGE_PASSWORD, changePasswordWorker);
  yield takeLatest(AUTH_ACTIONS.DELETE_ACCOUNT, deleteAccountWorker);
  yield takeLatest(AUTH_ACTIONS.LOGOUT, logoutWorker);
}
import { AUTH_ACTIONS } from './auth.constants';

const storedAuth = JSON.parse(sessionStorage.getItem('encoreAuth') || 'null');

const initialState = {
  accessToken: storedAuth?.accessToken || storedAuth?.access_token || null,
  refreshToken: storedAuth?.refreshToken || storedAuth?.refresh_token || null,
  user: storedAuth?.user || null,
  status: storedAuth?.accessToken ? 'success' : 'idle',
  error: null,
  profileStatus: 'idle',
  profileError: null,
  passwordStatus: 'idle',
  passwordError: null,
  deleteStatus: 'idle',
  deleteError: null,
};

export default function authReducer(state = initialState, action) {
  switch (action.type) {
    case AUTH_ACTIONS.LOGIN:
    case AUTH_ACTIONS.REGISTER:
      return { ...state, status: 'loading', error: null };
    case AUTH_ACTIONS.LOGIN_SUCCESS:
      return { ...state, ...action.payload, status: 'success', error: null };
    case AUTH_ACTIONS.REGISTER_SUCCESS:
      return { ...state, user: action.payload, error: null };
    case AUTH_ACTIONS.LOGIN_FAILURE:
    case AUTH_ACTIONS.REGISTER_FAILURE:
      return { ...state, status: 'error', error: action.payload };
    case AUTH_ACTIONS.UPDATE_PROFILE:
      return { ...state, profileStatus: 'loading', profileError: null };
    case AUTH_ACTIONS.UPDATE_PROFILE_SUCCESS:
      return { ...state, user: action.payload, profileStatus: 'success', profileError: null };
    case AUTH_ACTIONS.UPDATE_PROFILE_FAILURE:
      return { ...state, profileStatus: 'error', profileError: action.payload };
    case AUTH_ACTIONS.RESET_PROFILE_UPDATE:
      return { ...state, profileStatus: 'idle', profileError: null };
    case AUTH_ACTIONS.CHANGE_PASSWORD:
      return { ...state, passwordStatus: 'loading', passwordError: null };
    case AUTH_ACTIONS.CHANGE_PASSWORD_SUCCESS:
      return { ...state, passwordStatus: 'success', passwordError: null };
    case AUTH_ACTIONS.CHANGE_PASSWORD_FAILURE:
      return { ...state, passwordStatus: 'error', passwordError: action.payload };
    case AUTH_ACTIONS.RESET_PASSWORD_CHANGE:
      return { ...state, passwordStatus: 'idle', passwordError: null };
    case AUTH_ACTIONS.DELETE_ACCOUNT:
      return { ...state, deleteStatus: 'loading', deleteError: null };
    case AUTH_ACTIONS.DELETE_ACCOUNT_FAILURE:
      return { ...state, deleteStatus: 'error', deleteError: action.payload };
    case AUTH_ACTIONS.RESET_DELETE_ACCOUNT:
      return { ...state, deleteStatus: 'idle', deleteError: null };
    case AUTH_ACTIONS.DELETE_ACCOUNT_SUCCESS:
    case AUTH_ACTIONS.LOGOUT:
      return {
        accessToken: null,
        refreshToken: null,
        user: null,
        status: 'idle',
        error: null,
        profileStatus: 'idle',
        profileError: null,
        passwordStatus: 'idle',
        passwordError: null,
        deleteStatus: 'idle',
        deleteError: null,
      };
    default:
      return state;
  }
}
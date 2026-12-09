import { AUTH_ACTIONS } from './auth.constants';

export const login = (credentials) => ({ type: AUTH_ACTIONS.LOGIN, payload: credentials });
export const register = (userData) => ({ type: AUTH_ACTIONS.REGISTER, payload: userData });
export const updateProfile = (profileData) => ({ type: AUTH_ACTIONS.UPDATE_PROFILE, payload: profileData });
export const resetProfileUpdate = () => ({ type: AUTH_ACTIONS.RESET_PROFILE_UPDATE });
export const changePassword = (passwordData) => ({ type: AUTH_ACTIONS.CHANGE_PASSWORD, payload: passwordData });
export const resetPasswordChange = () => ({ type: AUTH_ACTIONS.RESET_PASSWORD_CHANGE });
export const deleteAccount = () => ({ type: AUTH_ACTIONS.DELETE_ACCOUNT });
export const resetDeleteAccount = () => ({ type: AUTH_ACTIONS.RESET_DELETE_ACCOUNT });
export const logout = () => ({ type: AUTH_ACTIONS.LOGOUT });
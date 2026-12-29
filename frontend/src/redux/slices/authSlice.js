import { createSlice } from '@reduxjs/toolkit';

const isValidJwt = (token) => {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  try {
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
};

const clearAuthStorage = () => {
  localStorage.removeItem('sf_user');
  localStorage.removeItem('sf_token');
  localStorage.removeItem('sf_refresh_token');
};

const savedToken = localStorage.getItem('sf_token') || null;
const savedUser = (() => {
  if (!isValidJwt(savedToken)) {
    clearAuthStorage();
    return null;
  }
  try {
    return JSON.parse(localStorage.getItem('sf_user')) || null;
  } catch {
    clearAuthStorage();
    return null;
  }
})();

const initialState = {
  user: savedUser,
  token: savedUser ? savedToken : null,
  isAuthenticated: Boolean(savedUser && isValidJwt(savedToken)),
  wishlist: (() => {
    try {
      return JSON.parse(localStorage.getItem('sf_wishlist')) || [];
    } catch {
      return [];
    }
  })(),
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess(state, action) {
      const { user, token, refreshToken } = action.payload;
      if (!isValidJwt(token) || !user) return;
      state.user = user;
      state.token = token;
      state.isAuthenticated = true;
      localStorage.setItem('sf_user', JSON.stringify(user));
      localStorage.setItem('sf_token', token);
      if (refreshToken) {
        localStorage.setItem('sf_refresh_token', refreshToken);
      }
    },
    updateProfile(state, action) {
      state.user = { ...state.user, ...action.payload };
      localStorage.setItem('sf_user', JSON.stringify(state.user));
    },
    toggleWishlist(state, action) {
      const foodId = action.payload;
      const exists = state.wishlist.includes(foodId);
      state.wishlist = exists
        ? state.wishlist.filter((id) => id !== foodId)
        : [...state.wishlist, foodId];
      localStorage.setItem('sf_wishlist', JSON.stringify(state.wishlist));
    },
    logout(state) {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      clearAuthStorage();
    },
  },
});

export { isValidJwt };
export const { loginSuccess, updateProfile, toggleWishlist, logout } = authSlice.actions;
export default authSlice.reducer;

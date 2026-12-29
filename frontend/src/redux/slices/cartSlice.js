import { createSlice } from '@reduxjs/toolkit';

const loadCart = () => {
  try {
    return JSON.parse(localStorage.getItem('sf_cart')) || [];
  } catch {
    return [];
  }
};

const saveCart = (items) => {
  localStorage.setItem('sf_cart', JSON.stringify(items));
};

const initialState = {
  items: loadCart(),
  appliedCoupon: null,
  drawerOpen: false,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action) {
      const item = action.payload;
      const qty = item.quantity || 1;
      const existing = state.items.find((i) => i.id === item.id);
      if (existing) {
        existing.quantity += qty;
      } else {
        state.items.push({
          id: item.id,
          name: item.name,
          price: item.price,
          image: item.image,
          category: item.category,
          isVeg: item.isVeg,
          spiceLevel: item.spiceLevel,
          quantity: qty,
        });
      }
      saveCart(state.items);
    },
    updateQuantity(state, action) {
      const { id, quantity } = action.payload;
      if (quantity <= 0) {
        state.items = state.items.filter((i) => i.id !== id);
      } else {
        const existing = state.items.find((i) => i.id === id);
        if (existing) existing.quantity = quantity;
      }
      saveCart(state.items);
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((i) => i.id !== action.payload);
      saveCart(state.items);
    },
    applyCoupon(state, action) {
      state.appliedCoupon = action.payload;
    },
    clearCoupon(state) {
      state.appliedCoupon = null;
    },
    clearCart(state) {
      state.items = [];
      state.appliedCoupon = null;
      saveCart(state.items);
    },
    setCartDrawerOpen(state, action) {
      state.drawerOpen = action.payload;
    },
  },
});

export const {
  addToCart,
  updateQuantity,
  removeFromCart,
  applyCoupon,
  clearCoupon,
  clearCart,
  setCartDrawerOpen,
} = cartSlice.actions;

export const selectCartCount = (state) =>
  state.cart.items.reduce((total, item) => total + item.quantity, 0);

export default cartSlice.reducer;

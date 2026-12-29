import { createSlice } from '@reduxjs/toolkit';
import {
  INITIAL_CATEGORIES,
  INITIAL_COUPONS,
  INITIAL_CUSTOMERS,
  INITIAL_DELIVERY_PERSONS,
  INITIAL_FOODS,
  INITIAL_ORDERS,
  INITIAL_REVIEWS,
  INITIAL_SETTINGS,
} from '../../data/mockData';
import { generateInvoiceNumber, generateOrderNumber } from '../../utils/format';

const load = (key, fallback) => {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch {
    return fallback;
  }
};

const persist = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
};

const initialState = {
  foods: load('sf_foods', INITIAL_FOODS),
  categories: load('sf_categories', INITIAL_CATEGORIES),
  orders: load('sf_orders', INITIAL_ORDERS),
  coupons: load('sf_coupons', INITIAL_COUPONS),
  customers: load('sf_customers', INITIAL_CUSTOMERS),
  deliveryPersons: load('sf_delivery', INITIAL_DELIVERY_PERSONS),
  reviews: load('sf_reviews', INITIAL_REVIEWS),
  settings: load('sf_settings', INITIAL_SETTINGS),
};

const restaurantSlice = createSlice({
  name: 'restaurant',
  initialState,
  reducers: {
    // Foods
    addFood(state, action) {
      const newFood = {
        ...action.payload,
        id: `food-${Date.now()}`,
        rating: 4.8,
        reviewsCount: 0,
      };
      state.foods.unshift(newFood);
      persist('sf_foods', state.foods);
    },
    updateFood(state, action) {
      const idx = state.foods.findIndex((f) => f.id === action.payload.id);
      if (idx !== -1) {
        state.foods[idx] = { ...state.foods[idx], ...action.payload };
        persist('sf_foods', state.foods);
      }
    },
    deleteFood(state, action) {
      state.foods = state.foods.filter((f) => f.id !== action.payload);
      persist('sf_foods', state.foods);
    },

    // Categories
    addCategory(state, action) {
      state.categories.push({
        ...action.payload,
        id: `cat-${Date.now()}`,
        slug: action.payload.name.toLowerCase().replace(/\s+/g, '-'),
        active: true,
        itemCount: 0,
      });
      persist('sf_categories', state.categories);
    },
    updateCategory(state, action) {
      const idx = state.categories.findIndex((c) => c.id === action.payload.id);
      if (idx !== -1) {
        state.categories[idx] = { ...state.categories[idx], ...action.payload };
        persist('sf_categories', state.categories);
      }
    },
    deleteCategory(state, action) {
      state.categories = state.categories.filter((c) => c.id !== action.payload);
      persist('sf_categories', state.categories);
    },

    // Orders
    placeOrder(state, action) {
      const now = new Date().toISOString();
      const order = {
        ...action.payload,
        id: generateOrderNumber(),
        invoiceNumber: generateInvoiceNumber(),
        status: 'Order Placed',
        deliveryPersonId: null,
        deliveryPersonName: 'Awaiting Assignment',
        deliveryLocation: { lat: 17.4126, lng: 78.4482, eta: '30 mins', progress: 15 },
        createdAt: now,
        timeline: [
          {
            status: 'Order Placed',
            time: now,
            note: 'Order received and payment verified via SPICY FOOD',
          },
        ],
      };
      state.orders.unshift(order);
      persist('sf_orders', state.orders);
    },
    updateOrderStatus(state, action) {
      const { orderId, status, note } = action.payload;
      const order = state.orders.find((o) => o.id === orderId);
      if (order) {
        order.status = status;
        const progressMap = {
          'Order Placed': 15,
          'Order Confirmed': 30,
          'Food Preparation': 50,
          'Ready for Pickup': 68,
          'Out for Delivery': 82,
          Delivered: 100,
          Cancelled: 0,
        };
        const etaMap = {
          'Order Placed': '30 mins',
          'Order Confirmed': '26 mins',
          'Food Preparation': '20 mins',
          'Ready for Pickup': '15 mins',
          'Out for Delivery': '9 mins',
          Delivered: 'Delivered',
          Cancelled: 'Cancelled',
        };
        order.deliveryLocation = {
          ...(order.deliveryLocation || { lat: 17.4126, lng: 78.4482 }),
          progress: progressMap[status] ?? 50,
          eta: etaMap[status] ?? '20 mins',
        };
        order.timeline.push({
          status,
          time: new Date().toISOString(),
          note: note || `Order moved to ${status}`,
        });
        persist('sf_orders', state.orders);
      }
    },
    assignDeliveryPerson(state, action) {
      const { orderId, deliveryPersonId } = action.payload;
      const order = state.orders.find((o) => o.id === orderId);
      const driver = state.deliveryPersons.find((d) => d.id === deliveryPersonId);
      if (order && driver) {
        order.deliveryPersonId = driver.id;
        order.deliveryPersonName = driver.name;
        driver.status = 'On Delivery';
        driver.activeOrders = (driver.activeOrders || 0) + 1;
        persist('sf_orders', state.orders);
        persist('sf_delivery', state.deliveryPersons);
      }
    },
    updateDeliveryLocation(state, action) {
      const { orderId, lat, lng, eta, progress } = action.payload;
      const order = state.orders.find((o) => o.id === orderId);
      if (order) {
        order.deliveryLocation = {
          ...(order.deliveryLocation || {}),
          lat,
          lng,
          eta: eta || order.deliveryLocation?.eta || '10 mins',
          progress: progress ?? order.deliveryLocation?.progress ?? 75,
        };
        persist('sf_orders', state.orders);
      }
    },
    refundOrderPayment(state, action) {
      const order = state.orders.find((o) => o.id === action.payload);
      if (order) {
        order.paymentStatus = 'Refunded';
        order.status = 'Cancelled';
        order.timeline.push({
          status: 'Cancelled',
          time: new Date().toISOString(),
          note: 'Payment refunded to original payment method',
        });
        persist('sf_orders', state.orders);
      }
    },

    // Coupons
    addCoupon(state, action) {
      state.coupons.unshift({
        ...action.payload,
        id: `cpn-${Date.now()}`,
        active: true,
      });
      persist('sf_coupons', state.coupons);
    },
    toggleCoupon(state, action) {
      const c = state.coupons.find((item) => item.id === action.payload);
      if (c) {
        c.active = !c.active;
        persist('sf_coupons', state.coupons);
      }
    },
    deleteCoupon(state, action) {
      state.coupons = state.coupons.filter((c) => c.id !== action.payload);
      persist('sf_coupons', state.coupons);
    },

    // Customers
    toggleCustomerStatus(state, action) {
      const cust = state.customers.find((c) => c.id === action.payload);
      if (cust) {
        cust.status = cust.status === 'Active' ? 'Blocked' : 'Active';
        persist('sf_customers', state.customers);
      }
    },

    // Settings
    updateSettings(state, action) {
      state.settings = { ...state.settings, ...action.payload };
      persist('sf_settings', state.settings);
    },

    // Reviews
    addReview(state, action) {
      state.reviews.unshift({
        ...action.payload,
        id: `rev-${Date.now()}`,
        date: 'Just now',
      });
      persist('sf_reviews', state.reviews);
    },
  },
});

export const {
  addFood,
  updateFood,
  deleteFood,
  addCategory,
  updateCategory,
  deleteCategory,
  placeOrder,
  updateOrderStatus,
  assignDeliveryPerson,
  updateDeliveryLocation,
  refundOrderPayment,
  addCoupon,
  toggleCoupon,
  deleteCoupon,
  toggleCustomerStatus,
  updateSettings,
  addReview,
} = restaurantSlice.actions;

export default restaurantSlice.reducer;

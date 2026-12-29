export const formatCurrency = (amount) => {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
};

export const formatDate = (isoString) => {
  if (!isoString) return '—';
  const date = new Date(isoString);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTime = (isoString) => {
  if (!isoString) return '—';
  const date = new Date(isoString);
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const ORDER_STATUSES = [
  'Order Placed',
  'Order Confirmed',
  'Food Preparation',
  'Ready for Pickup',
  'Out for Delivery',
  'Delivered',
];

export const STATUS_COLORS = {
  'Order Placed': 'bg-blue-50 text-blue-700 border-blue-200',
  'Order Confirmed': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Food Preparation': 'bg-amber-50 text-amber-700 border-amber-200',
  'Ready for Pickup': 'bg-orange-50 text-orange-700 border-orange-200',
  'Out for Delivery': 'bg-purple-50 text-purple-700 border-purple-200',
  'Delivered': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Cancelled': 'bg-red-50 text-red-700 border-red-200',
  'Paid': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Pending': 'bg-amber-50 text-amber-700 border-amber-200',
  'Failed': 'bg-red-50 text-red-700 border-red-200',
  'Refunded': 'bg-gray-100 text-gray-700 border-gray-200',
  'Active': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Blocked': 'bg-red-50 text-red-700 border-red-200',
};

export const generateOrderNumber = () =>
  `SF-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;

export const generateInvoiceNumber = () =>
  `INV-SF-${new Date().getFullYear()}-${String(Math.floor(10000 + Math.random() * 90000))}`;

export const getInitials = (name = 'User') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

export const calculateOrderTotals = (items, coupon = null) => {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = Math.round(subtotal * 0.05); // 5% GST
  const deliveryCharge = subtotal >= 499 || subtotal === 0 ? 0 : 40;
  let discount = 0;

  if (coupon && subtotal >= (coupon.minOrder || 0)) {
    if (coupon.type === 'PERCENT') {
      discount = Math.round((subtotal * coupon.discount) / 100);
      if (coupon.maxDiscount) {
        discount = Math.min(discount, coupon.maxDiscount);
      }
    } else {
      discount = coupon.discount;
    }
  }

  const grandTotal = Math.max(0, subtotal + tax + deliveryCharge - discount);
  return { subtotal, tax, deliveryCharge, discount, grandTotal };
};

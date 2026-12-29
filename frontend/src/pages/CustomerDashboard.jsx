import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  FaBars,
  FaCreditCard,
  FaDownload,
  FaHeadset,
  FaHeart,
  FaHistory,
  FaHome,
  FaMapMarkerAlt,
  FaMotorcycle,
  FaPlus,
  FaSearch,
  FaShoppingBag,
  FaShoppingCart,
  FaSignOutAlt,
  FaTags,
  FaThLarge,
  FaTimes,
  FaTrash,
  FaUser,
  FaUtensils,
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import { logout, updateProfile } from '../redux/slices/authSlice';
import { applyCoupon, setCartDrawerOpen } from '../redux/slices/cartSlice';
import {
  STATUS_COLORS,
  formatCurrency,
  formatDateTime,
  getInitials,
} from '../utils/format';
import { downloadInvoicePdf } from '../utils/invoicePdf';
import FoodCard from '../components/common/FoodCard';
import OrderTracker from '../components/tracking/OrderTracker';
import Logo from '../components/common/Logo';

const SIDEBAR_ITEMS = [
  { id: 'overview', label: 'Dashboard Overview', icon: FaHome },
  { id: 'profile', label: 'My Profile', icon: FaUser },
  { id: 'menu', label: 'Browse Food Menu', icon: FaUtensils },
  { id: 'categories', label: 'Food Categories', icon: FaThLarge },
  { id: 'wishlist', label: 'Wishlist', icon: FaHeart },
  { id: 'orders', label: 'My Orders & History', icon: FaShoppingBag },
  { id: 'tracking', label: 'Track My Order', icon: FaMotorcycle },
  { id: 'payments', label: 'Payment History', icon: FaCreditCard },
  { id: 'invoices', label: 'Download Invoice', icon: FaDownload },
  { id: 'addresses', label: 'Saved Addresses', icon: FaMapMarkerAlt },
  { id: 'offers', label: 'Offers & Coupons', icon: FaTags },
  { id: 'support', label: 'Customer Support', icon: FaHeadset },
];

export default function CustomerDashboard() {
  const { section } = useParams();
  const activeTab = section || 'overview';
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user, wishlist } = useSelector((state) => state.auth);
  const { foods, categories, orders, coupons, settings } = useSelector((state) => state.restaurant);
  const cartCount = useSelector((state) =>
    state.cart.items.reduce((sum, i) => sum + i.quantity, 0)
  );

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });
  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    street: '',
    city: 'Hyderabad',
    state: 'Telangana',
    pincode: '',
  });
  const [supportMsg, setSupportMsg] = useState({ subject: '', orderId: '', message: '' });

  const myOrders = useMemo(
    () => orders.filter((o) => o.customerId === user?.id || o.customerEmail === user?.email),
    [orders, user]
  );

  const activeOrder = myOrders.find((o) => o.status !== 'Delivered' && o.status !== 'Cancelled') || myOrders[0];
  const [trackOrderId, setTrackOrderId] = useState(activeOrder?.id || '');
  const trackedOrder = myOrders.find((o) => o.id === trackOrderId) || activeOrder;

  const wishlistedFoods = foods.filter((f) => wishlist.includes(f.id));
  const totalSpent = myOrders
    .filter((o) => o.paymentStatus === 'Paid')
    .reduce((sum, o) => sum + o.grandTotal, 0);

  const filteredFoods = foods.filter((f) => {
    const matchCat = selectedCat === 'All' || f.category === selectedCat;
    const matchSearch =
      !search.trim() ||
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.category.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const addresses = user?.addresses || [];

  const handleSaveProfile = (e) => {
    e.preventDefault();
    dispatch(updateProfile(profileForm));
    toast.success('Profile updated successfully!');
  };

  const handleAddAddress = (e) => {
    e.preventDefault();
    if (!newAddress.street.trim()) return toast.error('Enter street address');
    const updated = [...addresses, { ...newAddress, id: `addr-${Date.now()}` }];
    dispatch(updateProfile({ addresses: updated }));
    setNewAddress({ label: 'Office', street: '', city: 'Hyderabad', state: 'Telangana', pincode: '' });
    toast.success('Address saved!');
  };

  const handleRemoveAddress = (id) => {
    dispatch(updateProfile({ addresses: addresses.filter((a) => a.id !== id) }));
    toast.success('Address removed');
  };

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Logged out successfully');
    navigate('/');
  };

  const goTab = (id) => {
    navigate(id === 'overview' ? '/dashboard' : `/dashboard/${id}`);
    setSidebarOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-gray-200 bg-white transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <Logo size="sm" />
          <button
            onClick={() => setSidebarOpen(false)}
            className="text-gray-500 lg:hidden"
          >
            <FaTimes />
          </button>
        </div>

        {/* User badge */}
        <div className="border-b border-gray-100 p-4">
          <div className="flex items-center gap-3 rounded-2xl bg-spicy-50/70 p-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-spicy-600 to-flame-500 text-sm font-bold text-white shadow">
              {getInitials(user?.name)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-gray-900">{user?.name}</p>
              <p className="truncate text-xs text-gray-500">{user?.email}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {SIDEBAR_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => goTab(id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                  isActive
                    ? 'bg-gradient-to-r from-spicy-600 to-flame-500 text-white shadow-md shadow-spicy-600/20'
                    : 'text-gray-600 hover:bg-spicy-50 hover:text-spicy-700'
                }`}
              >
                <Icon className="shrink-0 text-sm" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-gray-100 p-3">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-gray-200 bg-white/95 px-4 py-3.5 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 text-gray-700 lg:hidden"
            >
              <FaBars />
            </button>
            <div>
              <h1 className="text-base font-extrabold text-gray-900 sm:text-lg">
                {SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label || 'Customer Dashboard'}
              </h1>
              <p className="hidden text-xs text-gray-500 sm:block">
                Welcome back, {user?.name} — crave something spicy today?
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => dispatch(setCartDrawerOpen(true))}
              className="btn-secondary !px-3.5 !py-2 text-xs"
            >
              <FaShoppingCart /> Cart ({cartCount})
            </button>
            <Link to="/" className="btn-outline hidden !px-3.5 !py-2 text-xs sm:inline-flex">
              Website
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {/* 1. OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: 'Total Orders', value: myOrders.length, color: 'from-spicy-600 to-flame-500', icon: FaShoppingBag },
                  { label: 'Total Spent', value: formatCurrency(totalSpent), color: 'from-emerald-500 to-teal-500', icon: FaCreditCard },
                  { label: 'Wishlist Items', value: wishlistedFoods.length, color: 'from-rose-500 to-pink-500', icon: FaHeart },
                  { label: 'Available Offers', value: coupons.filter((c) => c.active).length, color: 'from-amber-500 to-orange-500', icon: FaTags },
                ].map(({ label, value, color, icon: Icon }) => (
                  <div key={label} className="card flex items-center gap-4 p-5">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${color} text-lg text-white shadow`}
                    >
                      <Icon />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-500">{label}</p>
                      <p className="text-2xl font-extrabold text-gray-900">{value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {trackedOrder && (
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-base font-bold text-gray-900">Active Order Tracking</h2>
                    <button
                      onClick={() => goTab('tracking')}
                      className="text-xs font-bold text-spicy-600 hover:underline"
                    >
                      Open Live Map →
                    </button>
                  </div>
                  <OrderTracker order={trackedOrder} restaurantSettings={settings} />
                </div>
              )}

              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-bold text-gray-900">Recommended For You</h2>
                  <button
                    onClick={() => goTab('menu')}
                    className="text-xs font-bold text-spicy-600 hover:underline"
                  >
                    Browse Full Menu →
                  </button>
                </div>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {foods.filter((f) => f.isPopular).slice(0, 4).map((food) => (
                    <FoodCard key={food.id} food={food} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. PROFILE */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="card max-w-2xl p-6">
              <h2 className="text-lg font-bold text-gray-900">Manage My Profile</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-gray-700">Full Name</label>
                  <input
                    type="text"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-gray-700">Mobile Number</label>
                  <input
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-gray-700">Email</label>
                  <input
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-gray-700">Default Address</label>
                  <textarea
                    rows={3}
                    value={profileForm.address}
                    onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                    className="input-field resize-none"
                  />
                </div>
              </div>
              <button type="submit" className="btn-primary mt-6">
                Save Changes
              </button>
            </form>
          )}

          {/* 3 & 4. BROWSE & SEARCH FOOD MENU */}
          {activeTab === 'menu' && (
            <div className="space-y-5">
              <div className="card flex flex-col gap-3 p-4 sm:flex-row">
                <div className="relative flex-1">
                  <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search food items..."
                    className="input-field pl-10"
                  />
                </div>
                <select
                  value={selectedCat}
                  onChange={(e) => setSelectedCat(e.target.value)}
                  className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700"
                >
                  <option value="All">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredFoods.map((food) => (
                  <FoodCard key={food.id} food={food} />
                ))}
              </div>
            </div>
          )}

          {/* 5. CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCat(cat.name);
                    goTab('menu');
                  }}
                  className="card flex flex-col items-start p-5 text-left hover:-translate-y-1 hover:border-spicy-200 hover:shadow-card-hover"
                >
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${cat.color} text-2xl shadow`}
                  >
                    {cat.emoji}
                  </div>
                  <h3 className="mt-4 text-base font-bold text-gray-900">{cat.name}</h3>
                  <p className="mt-1 text-xs text-gray-500">{cat.description}</p>
                  <span className="mt-3 text-xs font-bold text-spicy-600">
                    {foods.filter((f) => f.category === cat.name).length} items →
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* 7. WISHLIST */}
          {activeTab === 'wishlist' &&
            (wishlistedFoods.length === 0 ? (
              <div className="card py-16 text-center">
                <FaHeart className="mx-auto text-4xl text-spicy-200" />
                <h3 className="mt-4 text-lg font-bold text-gray-900">Your wishlist is empty</h3>
                <p className="mt-1 text-sm text-gray-500">Tap the heart icon on any dish to save it here.</p>
                <button onClick={() => goTab('menu')} className="btn-primary mt-5">
                  Explore Menu
                </button>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {wishlistedFoods.map((food) => (
                  <FoodCard key={food.id} food={food} />
                ))}
              </div>
            ))}

          {/* 8 & 9. ORDERS & ORDER HISTORY */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {myOrders.length === 0 ? (
                <div className="card py-16 text-center">
                  <FaHistory className="mx-auto text-4xl text-gray-300" />
                  <h3 className="mt-3 text-lg font-bold text-gray-900">No orders yet</h3>
                  <button onClick={() => goTab('menu')} className="btn-primary mt-4">
                    Order Now
                  </button>
                </div>
              ) : (
                myOrders.map((order) => (
                  <div key={order.id} className="card p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3">
                      <div>
                        <p className="text-sm font-extrabold text-gray-900">Order #{order.id}</p>
                        <p className="text-xs text-gray-500">{formatDateTime(order.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-bold ${
                            STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {order.status}
                        </span>
                        <span className="text-base font-extrabold text-spicy-600">
                          {formatCurrency(order.grandTotal)}
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs text-gray-600">
                      {order.items.map((item, idx) => (
                        <span
                          key={idx}
                          className="rounded-lg bg-gray-100 px-2.5 py-1 font-medium text-gray-800"
                        >
                          {item.quantity} × {item.name}
                        </span>
                      ))}
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <button
                        onClick={() => {
                          setTrackOrderId(order.id);
                          goTab('tracking');
                        }}
                        className="btn-secondary !px-3.5 !py-2 text-xs"
                      >
                        <FaMotorcycle /> Track Order
                      </button>
                      <button
                        onClick={() => {
                          downloadInvoicePdf(order, settings);
                          toast.success(`Invoice ${order.invoiceNumber} downloaded!`);
                        }}
                        className="btn-outline !px-3.5 !py-2 text-xs"
                      >
                        <FaDownload /> Download PDF Invoice
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 10. TRACK MY ORDER */}
          {activeTab === 'tracking' && (
            <div className="space-y-5">
              {myOrders.length > 0 && (
                <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
                  <span className="text-sm font-bold text-gray-800">Select Order to Track:</span>
                  <select
                    value={trackedOrder?.id || ''}
                    onChange={(e) => setTrackOrderId(e.target.value)}
                    className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold"
                  >
                    {myOrders.map((o) => (
                      <option key={o.id} value={o.id}>
                        #{o.id} — {o.status} ({formatCurrency(o.grandTotal)})
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {trackedOrder ? (
                <OrderTracker order={trackedOrder} restaurantSettings={settings} />
              ) : (
                <div className="card py-16 text-center text-gray-500">No active orders to track.</div>
              )}
            </div>
          )}

          {/* 11. PAYMENT HISTORY */}
          {activeTab === 'payments' && (
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-xs font-bold uppercase text-gray-500">
                    <tr>
                      <th className="px-5 py-3.5">Payment ID</th>
                      <th className="px-5 py-3.5">Order ID</th>
                      <th className="px-5 py-3.5">Method</th>
                      <th className="px-5 py-3.5">Date</th>
                      <th className="px-5 py-3.5">Amount</th>
                      <th className="px-5 py-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {myOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-gray-50/70">
                        <td className="px-5 py-3.5 font-mono text-xs font-semibold">{o.paymentId}</td>
                        <td className="px-5 py-3.5 font-semibold text-gray-900">{o.id}</td>
                        <td className="px-5 py-3.5 text-gray-600">{o.paymentMethod}</td>
                        <td className="px-5 py-3.5 text-xs text-gray-500">{formatDateTime(o.createdAt)}</td>
                        <td className="px-5 py-3.5 font-bold text-gray-900">{formatCurrency(o.grandTotal)}</td>
                        <td className="px-5 py-3.5">
                          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${STATUS_COLORS[o.paymentStatus]}`}>
                            {o.paymentStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 12. DOWNLOAD INVOICE */}
          {activeTab === 'invoices' && (
            <div className="grid gap-4 md:grid-cols-2">
              {myOrders.map((order) => (
                <div key={order.id} className="card flex items-center justify-between p-5">
                  <div>
                    <p className="text-xs font-bold uppercase text-spicy-600">
                      {order.invoiceNumber}
                    </p>
                    <p className="mt-1 text-base font-bold text-gray-900">Order #{order.id}</p>
                    <p className="text-xs text-gray-500">
                      {formatDateTime(order.createdAt)} • {formatCurrency(order.grandTotal)}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      downloadInvoicePdf(order, settings);
                      toast.success('Invoice PDF generated!');
                    }}
                    className="btn-primary !px-4 !py-2 text-xs"
                  >
                    <FaDownload /> PDF
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* 13. SAVED ADDRESSES */}
          {activeTab === 'addresses' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-3">
                <h2 className="text-base font-bold text-gray-900">Saved Delivery Addresses</h2>
                {addresses.map((addr) => (
                  <div key={addr.id} className="card flex items-start justify-between p-4">
                    <div className="flex gap-3">
                      <FaMapMarkerAlt className="mt-1 text-spicy-600" />
                      <div>
                        <p className="text-sm font-bold text-gray-900">{addr.label}</p>
                        <p className="text-xs text-gray-500">
                          {addr.street}, {addr.city}, {addr.state} - {addr.pincode}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveAddress(addr.id)}
                      className="text-gray-400 hover:text-red-600"
                    >
                      <FaTrash className="text-xs" />
                    </button>
                  </div>
                ))}
              </div>
              <form onSubmit={handleAddAddress} className="card space-y-3 p-5">
                <h3 className="text-base font-bold text-gray-900">Add New Address</h3>
                <select
                  value={newAddress.label}
                  onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                  className="input-field"
                >
                  <option>Home</option>
                  <option>Work</option>
                  <option>Other</option>
                </select>
                <input
                  required
                  placeholder="Street / Flat / Landmark"
                  value={newAddress.street}
                  onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                  className="input-field"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="City"
                    value={newAddress.city}
                    onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                    className="input-field"
                  />
                  <input
                    required
                    placeholder="Pincode"
                    value={newAddress.pincode}
                    onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
                    className="input-field"
                  />
                </div>
                <button type="submit" className="btn-primary w-full">
                  <FaPlus /> Save Address
                </button>
              </form>
            </div>
          )}

          {/* 14. OFFERS & COUPONS */}
          {activeTab === 'offers' && (
            <div className="grid gap-4 sm:grid-cols-2">
              {coupons.filter((c) => c.active).map((coupon) => (
                <div key={coupon.id} className="card border-l-4 border-l-spicy-600 p-5">
                  <span className="badge-flame">{coupon.badge}</span>
                  <h3 className="mt-2 text-lg font-bold text-gray-900">{coupon.title}</h3>
                  <p className="mt-1 text-sm text-gray-500">{coupon.description}</p>
                  <div className="mt-4 flex items-center justify-between rounded-xl bg-gray-50 p-3">
                    <span className="font-mono text-sm font-extrabold text-spicy-700">
                      {coupon.code}
                    </span>
                    <button
                      onClick={() => {
                        dispatch(applyCoupon(coupon));
                        toast.success(`Coupon ${coupon.code} attached to your cart!`);
                      }}
                      className="btn-primary !px-3.5 !py-1.5 text-xs"
                    >
                      Apply to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 15. CUSTOMER SUPPORT */}
          {activeTab === 'support' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                toast.success('Support ticket created! Our team will contact you shortly.');
                setSupportMsg({ subject: '', orderId: '', message: '' });
              }}
              className="card max-w-2xl space-y-4 p-6"
            >
              <h2 className="text-lg font-bold text-gray-900">Customer Support Helpdesk</h2>
              <p className="text-sm text-gray-500">
                Have an issue with an order, refund, or delivery? Call {settings.phone} or raise a ticket below.
              </p>
              <input
                required
                placeholder="Subject (e.g. Delayed delivery, Refund inquiry)"
                value={supportMsg.subject}
                onChange={(e) => setSupportMsg({ ...supportMsg, subject: e.target.value })}
                className="input-field"
              />
              <input
                placeholder="Order ID (optional, e.g. SF-2026-4821)"
                value={supportMsg.orderId}
                onChange={(e) => setSupportMsg({ ...supportMsg, orderId: e.target.value })}
                className="input-field"
              />
              <textarea
                required
                rows={4}
                placeholder="Describe your issue..."
                value={supportMsg.message}
                onChange={(e) => setSupportMsg({ ...supportMsg, message: e.target.value })}
                className="input-field resize-none"
              />
              <button type="submit" className="btn-primary">
                Submit Support Ticket
              </button>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}

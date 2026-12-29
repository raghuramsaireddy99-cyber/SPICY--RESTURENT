import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  FaBars,
  FaBan,
  FaChartBar,
  FaCheck,
  FaCheckCircle,
  FaCog,
  FaCreditCard,
  FaDownload,
  FaEdit,
  FaFileInvoice,
  FaHome,
  FaMotorcycle,
  FaPlus,
  FaRupeeSign,
  FaShoppingBag,
  FaSignOutAlt,
  FaTags,
  FaThLarge,
  FaTimes,
  FaTrash,
  FaUndo,
  FaUsers,
  FaUtensils,
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import {
  addCategory,
  addCoupon,
  addFood,
  assignDeliveryPerson,
  deleteCategory,
  deleteCoupon,
  deleteFood,
  refundOrderPayment,
  toggleCoupon,
  toggleCustomerStatus,
  updateCategory,
  updateDeliveryLocation,
  updateFood,
  updateOrderStatus,
  updateSettings,
} from '../redux/slices/restaurantSlice';
import { logout } from '../redux/slices/authSlice';
import {
  BEST_SELLING_ITEMS,
  MONTHLY_SALES_DATA,
  WEEKLY_SALES_DATA,
} from '../data/mockData';
import {
  ORDER_STATUSES,
  STATUS_COLORS,
  formatCurrency,
  formatDateTime,
} from '../utils/format';
import { downloadInvoicePdf } from '../utils/invoicePdf';
import Logo from '../components/common/Logo';
import FoodImage from '../components/common/FoodImage';

const ADMIN_TABS = [
  { id: 'overview', label: 'Dashboard Overview', icon: FaHome },
  { id: 'foods', label: 'Food Management', icon: FaUtensils },
  { id: 'categories', label: 'Category Management', icon: FaThLarge },
  { id: 'orders', label: 'Order Management', icon: FaShoppingBag },
  { id: 'customers', label: 'Customer Management', icon: FaUsers },
  { id: 'payments', label: 'Payment Management', icon: FaCreditCard },
  { id: 'invoices', label: 'Invoice Management', icon: FaFileInvoice },
  { id: 'delivery', label: 'Delivery Management', icon: FaMotorcycle },
  { id: 'offers', label: 'Offers Management', icon: FaTags },
  { id: 'reports', label: 'Sales Reports', icon: FaChartBar },
  { id: 'settings', label: 'Restaurant Settings', icon: FaCog },
];

export default function AdminDashboard() {
  const { section } = useParams();
  const activeTab = section || 'overview';
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { foods, categories, orders, customers, coupons, deliveryPersons, settings } =
    useSelector((state) => state.restaurant);

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Food Modal State
  const [foodFormOpen, setFoodFormOpen] = useState(false);
  const [editingFood, setEditingFood] = useState(null);
  const [foodForm, setFoodForm] = useState({
    name: '',
    category: 'Biryani',
    price: '',
    originalPrice: '',
    description: '',
    image: '',
    spiceLevel: 'Hot',
    isVeg: false,
    available: true,
    isPopular: false,
  });

  // Category Form State
  const [catForm, setCatForm] = useState({ id: null, name: '', description: '', emoji: '🍲' });

  // Coupon Form State
  const [couponForm, setCouponForm] = useState({
    code: '',
    title: '',
    description: '',
    type: 'PERCENT',
    discount: 20,
    maxDiscount: 150,
    minOrder: 399,
    expiryDate: '2027-12-31',
    badge: 'SPECIAL',
  });

  // Payment Filter
  const [paymentFilter, setPaymentFilter] = useState('All');

  // Reports Range
  const [reportRange, setReportRange] = useState('weekly');

  // Settings Form
  const [settingsForm, setSettingsForm] = useState({ ...settings });

  // Selected customer for history view
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // KPIs
  const kpis = useMemo(() => {
    const totalRevenue = orders
      .filter((o) => o.paymentStatus === 'Paid')
      .reduce((sum, o) => sum + o.grandTotal, 0);
    const pendingOrders = orders.filter((o) =>
      ['Order Placed', 'Order Confirmed', 'Food Preparation', 'Ready for Pickup', 'Out for Delivery'].includes(o.status)
    ).length;
    const completedOrders = orders.filter((o) => o.status === 'Delivered').length;
    const cancelledOrders = orders.filter((o) => o.status === 'Cancelled').length;
    return {
      totalOrders: orders.length,
      totalRevenue,
      totalCustomers: customers.length,
      totalFoods: foods.length,
      pendingOrders,
      completedOrders,
      cancelledOrders,
    };
  }, [orders, customers, foods]);

  const goTab = (id) => {
    navigate(id === 'overview' ? '/admin' : `/admin/${id}`);
    setSidebarOpen(false);
  };

  const openAddFood = () => {
    setEditingFood(null);
    setFoodForm({
      name: '',
      category: categories[0]?.name || 'Biryani',
      price: '',
      originalPrice: '',
      description: '',
      image: '',
      spiceLevel: 'Hot',
      isVeg: false,
      available: true,
      isPopular: false,
    });
    setFoodFormOpen(true);
  };

  const openEditFood = (food) => {
    setEditingFood(food);
    setFoodForm({ ...food });
    setFoodFormOpen(true);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setFoodForm((prev) => ({ ...prev, image: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveFood = (e) => {
    e.preventDefault();
    const payload = {
      ...foodForm,
      price: Number(foodForm.price),
      originalPrice: Number(foodForm.originalPrice || foodForm.price),
      prepTime: foodForm.prepTime || '20 mins',
    };
    if (editingFood) {
      dispatch(updateFood({ ...payload, id: editingFood.id }));
      toast.success('Food item updated!');
    } else {
      dispatch(addFood(payload));
      toast.success('New food item added to menu!');
    }
    setFoodFormOpen(false);
  };

  const handleSaveCategory = (e) => {
    e.preventDefault();
    if (!catForm.name.trim()) return;
    if (catForm.id) {
      dispatch(updateCategory(catForm));
      toast.success('Category updated!');
    } else {
      dispatch(addCategory({ ...catForm, color: 'from-spicy-500 to-flame-500' }));
      toast.success('Category added!');
    }
    setCatForm({ id: null, name: '', description: '', emoji: '🍲' });
  };

  const handleSaveCoupon = (e) => {
    e.preventDefault();
    dispatch(
      addCoupon({
        ...couponForm,
        code: couponForm.code.toUpperCase().trim(),
        discount: Number(couponForm.discount),
        maxDiscount: Number(couponForm.maxDiscount),
        minOrder: Number(couponForm.minOrder),
      })
    );
    toast.success(`Coupon ${couponForm.code.toUpperCase()} created!`);
    setCouponForm({
      code: '',
      title: '',
      description: '',
      type: 'PERCENT',
      discount: 20,
      maxDiscount: 150,
      minOrder: 399,
      expiryDate: '2027-12-31',
      badge: 'SPECIAL',
    });
  };

  const filteredPayments = orders.filter((o) =>
    paymentFilter === 'All' ? true : o.paymentStatus === paymentFilter
  );

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Logged out of Admin Portal');
    navigate('/');
  };

  return (
    <div className="flex min-h-screen bg-gray-100/80">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Dark Premium Admin Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-gray-950 text-gray-300 transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <Logo light size="sm" />
          <button onClick={() => setSidebarOpen(false)} className="text-gray-400 lg:hidden">
            <FaTimes />
          </button>
        </div>

        <div className="px-4 py-3">
          <span className="inline-flex rounded-full bg-spicy-600/20 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-flame-400">
            Admin Command Center
          </span>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {ADMIN_TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => goTab(id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                  active
                    ? 'bg-gradient-to-r from-spicy-600 to-flame-500 text-white shadow-lg shadow-spicy-600/25'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="shrink-0 text-sm" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-400 hover:bg-red-500/10"
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 text-gray-700 lg:hidden"
            >
              <FaBars />
            </button>
            <div>
              <h1 className="text-base font-extrabold text-gray-900 sm:text-lg">
                {ADMIN_TABS.find((t) => t.id === activeTab)?.label || 'Admin Dashboard'}
              </h1>
              <p className="hidden text-xs text-gray-500 sm:block">
                Complete control over {settings.name}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <button onClick={openAddFood} className="btn-primary !px-3.5 !py-2 text-xs">
              <FaPlus /> Add Food
            </button>
            <Link to="/" className="btn-outline hidden !px-3.5 !py-2 text-xs sm:inline-flex">
              View Site
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {/* 1. OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* 7 KPI Cards */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Total Orders', value: kpis.totalOrders, icon: FaShoppingBag, color: 'bg-spicy-600' },
                  { label: 'Total Revenue', value: formatCurrency(kpis.totalRevenue), icon: FaRupeeSign, color: 'bg-emerald-600' },
                  { label: 'Total Customers', value: kpis.totalCustomers, icon: FaUsers, color: 'bg-blue-600' },
                  { label: 'Total Food Items', value: kpis.totalFoods, icon: FaUtensils, color: 'bg-flame-500' },
                  { label: 'Pending Orders', value: kpis.pendingOrders, icon: FaMotorcycle, color: 'bg-amber-500' },
                  { label: 'Completed Orders', value: kpis.completedOrders, icon: FaCheckCircle, color: 'bg-teal-600' },
                  { label: 'Cancelled Orders', value: kpis.cancelledOrders, icon: FaBan, color: 'bg-red-600' },
                ].map(({ label, value, icon: Icon, color }) => (
                  <div key={label} className="card flex items-center gap-4 p-5">
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${color} text-lg text-white shadow`}>
                      <Icon />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-500">{label}</p>
                      <p className="text-2xl font-extrabold text-gray-900">{value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Revenue Chart */}
              <div className="grid gap-6 lg:grid-cols-3">
                <div className="card p-5 lg:col-span-2">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-base font-bold text-gray-900">Weekly Revenue Trend</h2>
                    <span className="badge-spicy">Live Analytics</span>
                  </div>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={WEEKLY_SALES_DATA}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip formatter={(v) => formatCurrency(v)} />
                        <Bar dataKey="revenue" fill="#DC2626" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="card p-5">
                  <h2 className="mb-4 text-base font-bold text-gray-900">Best-Selling Items</h2>
                  <div className="space-y-3">
                    {BEST_SELLING_ITEMS.map((item, idx) => (
                      <div key={item.name} className="flex items-center justify-between rounded-xl bg-gray-50 p-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-spicy-100 text-xs font-bold text-spicy-700">
                            #{idx + 1}
                          </span>
                          <div>
                            <p className="text-xs font-bold text-gray-900">{item.name}</p>
                            <p className="text-[11px] text-gray-500">{item.sold} plates sold</p>
                          </div>
                        </div>
                        <span className="text-xs font-extrabold text-emerald-700">
                          {formatCurrency(item.revenue)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. FOOD MANAGEMENT */}
          {activeTab === 'foods' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-gray-600">
                  Manage <span className="font-bold text-gray-900">{foods.length}</span> menu items
                </p>
                <button onClick={openAddFood} className="btn-primary">
                  <FaPlus /> Add New Food Item
                </button>
              </div>
              <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-xs font-bold uppercase text-gray-500">
                      <tr>
                        <th className="px-5 py-3.5">Dish</th>
                        <th className="px-5 py-3.5">Category</th>
                        <th className="px-5 py-3.5">Price</th>
                        <th className="px-5 py-3.5">Type</th>
                        <th className="px-5 py-3.5">Availability</th>
                        <th className="px-5 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {foods.map((f) => (
                        <tr key={f.id} className="hover:bg-gray-50/70">
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-3">
                              <FoodImage src={f.image} alt={f.name} className="h-11 w-11 rounded-xl object-cover" />
                              <div>
                                <p className="font-bold text-gray-900">{f.name}</p>
                                <p className="text-xs text-gray-500 line-clamp-1 max-w-xs">{f.description}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3 text-gray-600">{f.category}</td>
                          <td className="px-5 py-3 font-bold text-gray-900">{formatCurrency(f.price)}</td>
                          <td className="px-5 py-3">
                            <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${f.isVeg ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                              {f.isVeg ? 'Veg' : 'Non-Veg'}
                            </span>
                          </td>
                          <td className="px-5 py-3">
                            <button
                              onClick={() => dispatch(updateFood({ id: f.id, available: !f.available }))}
                              className={`rounded-full px-3 py-1 text-xs font-bold ${f.available ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'}`}
                            >
                              {f.available ? 'In Stock' : 'Out of Stock'}
                            </button>
                          </td>
                          <td className="px-5 py-3 text-right">
                            <div className="inline-flex gap-2">
                              <button
                                onClick={() => openEditFood(f)}
                                className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                              >
                                <FaEdit />
                              </button>
                              <button
                                onClick={() => {
                                  dispatch(deleteFood(f.id));
                                  toast.success('Food item deleted');
                                }}
                                className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                              >
                                <FaTrash />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 3. CATEGORY MANAGEMENT */}
          {activeTab === 'categories' && (
            <div className="grid gap-6 lg:grid-cols-3">
              <form onSubmit={handleSaveCategory} className="card h-fit space-y-4 p-5">
                <h2 className="text-base font-bold text-gray-900">
                  {catForm.id ? 'Update Category' : 'Add New Category'}
                </h2>
                <input
                  required
                  placeholder="Category Name"
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  className="input-field"
                />
                <input
                  placeholder="Emoji Icon (e.g. 🍕)"
                  value={catForm.emoji}
                  onChange={(e) => setCatForm({ ...catForm, emoji: e.target.value })}
                  className="input-field"
                />
                <textarea
                  rows={3}
                  placeholder="Short description..."
                  value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                  className="input-field resize-none"
                />
                <div className="flex gap-2">
                  <button type="submit" className="btn-primary flex-1">
                    {catForm.id ? 'Update' : 'Add Category'}
                  </button>
                  {catForm.id && (
                    <button
                      type="button"
                      onClick={() => setCatForm({ id: null, name: '', description: '', emoji: '🍲' })}
                      className="btn-outline"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
                {categories.map((cat) => (
                  <div key={cat.id} className="card flex items-start justify-between p-4">
                    <div className="flex gap-3">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-spicy-50 text-2xl">
                        {cat.emoji}
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-gray-900">{cat.name}</h3>
                        <p className="text-xs text-gray-500">{cat.description}</p>
                        <span className="mt-1 inline-block text-[11px] font-bold text-spicy-600">
                          {foods.filter((f) => f.category === cat.name).length} items
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => setCatForm(cat)}
                        className="rounded-lg bg-blue-50 p-2 text-xs text-blue-600"
                      >
                        <FaEdit />
                      </button>
                      <button
                        onClick={() => {
                          dispatch(deleteCategory(cat.id));
                          toast.success('Category deleted');
                        }}
                        className="rounded-lg bg-red-50 p-2 text-xs text-red-600"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. ORDER MANAGEMENT */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-100 pb-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-base font-extrabold text-gray-900">#{order.id}</span>
                        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${STATUS_COLORS[order.status]}`}>
                          {order.status}
                        </span>
                        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${STATUS_COLORS[order.paymentStatus]}`}>
                          {order.paymentStatus}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-gray-500">
                        {order.customerName} • {order.customerPhone} • {formatDateTime(order.createdAt)}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-500">
                        Deliver to: {order.deliveryAddress?.street}, {order.deliveryAddress?.city}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-extrabold text-spicy-600">{formatCurrency(order.grandTotal)}</p>
                      <p className="text-xs text-gray-500">{order.paymentMethod}</p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {order.items.map((item, i) => (
                      <span key={i} className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700">
                        {item.quantity}× {item.name}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    {order.status === 'Order Placed' && (
                      <>
                        <button
                          onClick={() => {
                            dispatch(updateOrderStatus({ orderId: order.id, status: 'Order Confirmed', note: 'Accepted by admin' }));
                            toast.success(`Order ${order.id} accepted!`);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          <FaCheck /> Accept
                        </button>
                        <button
                          onClick={() => {
                            dispatch(updateOrderStatus({ orderId: order.id, status: 'Cancelled', note: 'Rejected by restaurant' }));
                            toast.error(`Order ${order.id} rejected`);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-700"
                        >
                          <FaTimes /> Reject
                        </button>
                      </>
                    )}

                    <select
                      value={order.status}
                      onChange={(e) => {
                        dispatch(updateOrderStatus({ orderId: order.id, status: e.target.value }));
                        toast.success(`Status updated to ${e.target.value}`);
                      }}
                      className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold"
                    >
                      {[...ORDER_STATUSES, 'Cancelled'].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>

                    <button
                      onClick={() => {
                        downloadInvoicePdf(order, settings);
                        toast.success('Invoice downloaded!');
                      }}
                      className="btn-outline !px-3 !py-2 text-xs"
                    >
                      <FaDownload /> Invoice PDF
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 5. CUSTOMER MANAGEMENT */}
          {activeTab === 'customers' && (
            <div className="space-y-5">
              <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-xs font-bold uppercase text-gray-500">
                      <tr>
                        <th className="px-5 py-3.5">Customer</th>
                        <th className="px-5 py-3.5">Phone</th>
                        <th className="px-5 py-3.5">Orders</th>
                        <th className="px-5 py-3.5">Total Spent</th>
                        <th className="px-5 py-3.5">Status</th>
                        <th className="px-5 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {customers.map((c) => (
                        <tr key={c.id} className="hover:bg-gray-50/70">
                          <td className="px-5 py-3.5">
                            <p className="font-bold text-gray-900">{c.name}</p>
                            <p className="text-xs text-gray-500">{c.email}</p>
                          </td>
                          <td className="px-5 py-3.5 text-gray-600">{c.phone}</td>
                          <td className="px-5 py-3.5 font-semibold">{c.totalOrders}</td>
                          <td className="px-5 py-3.5 font-bold text-emerald-700">{formatCurrency(c.totalSpent)}</td>
                          <td className="px-5 py-3.5">
                            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${STATUS_COLORS[c.status]}`}>
                              {c.status}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="inline-flex gap-2">
                              <button
                                onClick={() => setSelectedCustomer(c)}
                                className="btn-outline !px-3 !py-1.5 text-xs"
                              >
                                Details
                              </button>
                              <button
                                onClick={() => {
                                  dispatch(toggleCustomerStatus(c.id));
                                  toast.success(`Customer ${c.status === 'Active' ? 'blocked' : 'activated'}`);
                                }}
                                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                                  c.status === 'Active'
                                    ? 'bg-red-50 text-red-700 hover:bg-red-100'
                                    : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                }`}
                              >
                                {c.status === 'Active' ? 'Block' : 'Activate'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {selectedCustomer && (
                <div className="card p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-gray-900">
                      {selectedCustomer.name} — Order History
                    </h3>
                    <button onClick={() => setSelectedCustomer(null)} className="text-gray-400 hover:text-gray-700">
                      <FaTimes />
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">{selectedCustomer.address}</p>
                  <div className="mt-4 space-y-2">
                    {orders.filter((o) => o.customerId === selectedCustomer.id).map((o) => (
                      <div key={o.id} className="flex items-center justify-between rounded-xl bg-gray-50 px-4 py-2.5 text-xs">
                        <span className="font-bold">#{o.id}</span>
                        <span>{formatDateTime(o.createdAt)}</span>
                        <span className="font-bold text-spicy-600">{formatCurrency(o.grandTotal)}</span>
                        <span className={`rounded-full border px-2 py-0.5 font-bold ${STATUS_COLORS[o.status]}`}>{o.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 6. PAYMENT MANAGEMENT */}
          {activeTab === 'payments' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-2">
                  {['All', 'Paid', 'Failed', 'Refunded'].map((s) => (
                    <button
                      key={s}
                      onClick={() => setPaymentFilter(s)}
                      className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                        paymentFilter === s ? 'bg-spicy-600 text-white' : 'bg-white text-gray-600'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <p className="text-sm font-bold text-emerald-700">
                  Net Revenue: {formatCurrency(kpis.totalRevenue)}
                </p>
              </div>
              <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-xs font-bold uppercase text-gray-500">
                      <tr>
                        <th className="px-5 py-3.5">Txn ID</th>
                        <th className="px-5 py-3.5">Order</th>
                        <th className="px-5 py-3.5">Customer</th>
                        <th className="px-5 py-3.5">Method</th>
                        <th className="px-5 py-3.5">Amount</th>
                        <th className="px-5 py-3.5">Status</th>
                        <th className="px-5 py-3.5 text-right">Refund</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredPayments.map((o) => (
                        <tr key={o.id}>
                          <td className="px-5 py-3.5 font-mono text-xs">{o.paymentId}</td>
                          <td className="px-5 py-3.5 font-bold">#{o.id}</td>
                          <td className="px-5 py-3.5">{o.customerName}</td>
                          <td className="px-5 py-3.5 text-gray-600">{o.paymentMethod}</td>
                          <td className="px-5 py-3.5 font-bold">{formatCurrency(o.grandTotal)}</td>
                          <td className="px-5 py-3.5">
                            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${STATUS_COLORS[o.paymentStatus]}`}>
                              {o.paymentStatus}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            {o.paymentStatus === 'Paid' ? (
                              <button
                                onClick={() => {
                                  dispatch(refundOrderPayment(o.id));
                                  toast.success(`Refund initiated for #${o.id}`);
                                }}
                                className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700 hover:bg-amber-100"
                              >
                                <FaUndo /> Refund
                              </button>
                            ) : (
                              <span className="text-xs text-gray-400">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 7. INVOICE MANAGEMENT */}
          {activeTab === 'invoices' && (
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-xs font-bold uppercase text-gray-500">
                    <tr>
                      <th className="px-5 py-3.5">Invoice #</th>
                      <th className="px-5 py-3.5">Order ID</th>
                      <th className="px-5 py-3.5">Customer</th>
                      <th className="px-5 py-3.5">Date</th>
                      <th className="px-5 py-3.5">Total</th>
                      <th className="px-5 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td className="px-5 py-3.5 font-mono text-xs font-bold text-spicy-700">{o.invoiceNumber}</td>
                        <td className="px-5 py-3.5 font-semibold">{o.id}</td>
                        <td className="px-5 py-3.5">{o.customerName}</td>
                        <td className="px-5 py-3.5 text-xs text-gray-500">{formatDateTime(o.createdAt)}</td>
                        <td className="px-5 py-3.5 font-bold">{formatCurrency(o.grandTotal)}</td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            onClick={() => {
                              downloadInvoicePdf(o, settings);
                              toast.success(`Invoice ${o.invoiceNumber} generated!`);
                            }}
                            className="btn-primary !px-3.5 !py-1.5 text-xs"
                          >
                            <FaDownload /> Download PDF
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 8. DELIVERY MANAGEMENT */}
          {activeTab === 'delivery' && (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                {deliveryPersons.map((d) => (
                  <div key={d.id} className="card p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-gray-900">{d.name}</h3>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${d.status === 'Available' ? 'bg-emerald-50 text-emerald-700' : 'bg-purple-50 text-purple-700'}`}>
                        {d.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-gray-500">{d.phone} • {d.vehicle}</p>
                    <p className="mt-2 text-xs font-semibold text-gray-700">
                      Rating: {d.rating}★ • Live GPS: {d.lat}, {d.lng}
                    </p>
                  </div>
                ))}
              </div>

              <div className="card p-5">
                <h2 className="mb-4 text-base font-bold text-gray-900">Assign & Track Active Deliveries</h2>
                <div className="space-y-3">
                  {orders.filter((o) => o.status !== 'Delivered' && o.status !== 'Cancelled').map((o) => (
                    <div key={o.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-100 bg-gray-50 p-4">
                      <div>
                        <p className="text-sm font-bold text-gray-900">#{o.id} — {o.customerName}</p>
                        <p className="text-xs text-gray-500">
                          {o.deliveryAddress?.street} • Current: {o.deliveryPersonName}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={o.deliveryPersonId || ''}
                          onChange={(e) => {
                            dispatch(assignDeliveryPerson({ orderId: o.id, deliveryPersonId: e.target.value }));
                            toast.success('Delivery partner assigned!');
                          }}
                          className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold"
                        >
                          <option value="">Assign Partner</option>
                          {deliveryPersons.map((d) => (
                            <option key={d.id} value={d.id}>{d.name}</option>
                          ))}
                        </select>
                        <button
                          onClick={() => {
                            dispatch(
                              updateDeliveryLocation({
                                orderId: o.id,
                                lat: 17.4126 + (Math.random() - 0.5) * 0.03,
                                lng: 78.4482 + (Math.random() - 0.5) * 0.03,
                                eta: `${Math.floor(5 + Math.random() * 12)} mins`,
                                progress: Math.min(98, (o.deliveryLocation?.progress || 40) + 12),
                              })
                            );
                            toast.success('Live GPS location ping broadcasted!');
                          }}
                          className="btn-secondary !px-3 !py-2 text-xs"
                        >
                          Simulate GPS Ping
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 9. OFFERS MANAGEMENT */}
          {activeTab === 'offers' && (
            <div className="grid gap-6 lg:grid-cols-3">
              <form onSubmit={handleSaveCoupon} className="card h-fit space-y-3 p-5">
                <h2 className="text-base font-bold text-gray-900">Create Coupon Offer</h2>
                <input
                  required
                  placeholder="Coupon Code (e.g. WEEKEND30)"
                  value={couponForm.code}
                  onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })}
                  className="input-field uppercase"
                />
                <input
                  required
                  placeholder="Offer Title"
                  value={couponForm.title}
                  onChange={(e) => setCouponForm({ ...couponForm, title: e.target.value })}
                  className="input-field"
                />
                <input
                  required
                  placeholder="Short description"
                  value={couponForm.description}
                  onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
                  className="input-field"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={couponForm.type}
                    onChange={(e) => setCouponForm({ ...couponForm, type: e.target.value })}
                    className="input-field"
                  >
                    <option value="PERCENT">Percentage (%)</option>
                    <option value="FLAT">Flat (₹)</option>
                  </select>
                  <input
                    required
                    type="number"
                    placeholder="Discount"
                    value={couponForm.discount}
                    onChange={(e) => setCouponForm({ ...couponForm, discount: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    type="number"
                    placeholder="Min Order"
                    value={couponForm.minOrder}
                    onChange={(e) => setCouponForm({ ...couponForm, minOrder: e.target.value })}
                    className="input-field"
                  />
                  <input
                    required
                    type="date"
                    value={couponForm.expiryDate}
                    onChange={(e) => setCouponForm({ ...couponForm, expiryDate: e.target.value })}
                    className="input-field"
                  />
                </div>
                <button type="submit" className="btn-primary w-full">
                  Create Coupon
                </button>
              </form>

              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
                {coupons.map((c) => (
                  <div key={c.id} className="card p-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-mono text-base font-extrabold text-spicy-600">{c.code}</span>
                        <h3 className="text-sm font-bold text-gray-900">{c.title}</h3>
                      </div>
                      <button
                        onClick={() => dispatch(toggleCoupon(c.id))}
                        className={`rounded-full px-3 py-1 text-xs font-bold ${c.active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'}`}
                      >
                        {c.active ? 'Active' : 'Paused'}
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-gray-500">{c.description}</p>
                    <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-500">
                      <span>Expires: {c.expiryDate}</span>
                      <button
                        onClick={() => {
                          dispatch(deleteCoupon(c.id));
                          toast.success('Coupon removed');
                        }}
                        className="font-bold text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 10. REPORTS */}
          {activeTab === 'reports' && (
            <div className="space-y-6">
              <div className="flex gap-2">
                {['weekly', 'monthly'].map((r) => (
                  <button
                    key={r}
                    onClick={() => setReportRange(r)}
                    className={`rounded-full px-5 py-2 text-xs font-bold capitalize ${
                      reportRange === r ? 'bg-spicy-600 text-white' : 'bg-white text-gray-700'
                    }`}
                  >
                    {r} Sales Report
                  </button>
                ))}
              </div>

              <div className="card p-6">
                <h2 className="mb-4 text-base font-bold text-gray-900">
                  {reportRange === 'weekly' ? 'Weekly' : 'Monthly'} Revenue & Orders Analytics
                </h2>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={reportRange === 'weekly' ? WEEKLY_SALES_DATA : MONTHLY_SALES_DATA}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey={reportRange === 'weekly' ? 'day' : 'month'} />
                      <YAxis />
                      <Tooltip formatter={(val, name) => (name === 'revenue' ? formatCurrency(val) : val)} />
                      <Line type="monotone" dataKey="revenue" stroke="#DC2626" strokeWidth={3} dot={{ r: 5 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* 11. RESTAURANT SETTINGS */}
          {activeTab === 'settings' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                dispatch(updateSettings(settingsForm));
                toast.success('Restaurant settings updated!');
              }}
              className="card max-w-2xl space-y-4 p-6"
            >
              <h2 className="text-lg font-bold text-gray-900">Restaurant Configuration</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-gray-700">Restaurant Name</label>
                  <input
                    value={settingsForm.name}
                    onChange={(e) => setSettingsForm({ ...settingsForm, name: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-gray-700">GST Number</label>
                  <input
                    value={settingsForm.gstNumber}
                    onChange={(e) => setSettingsForm({ ...settingsForm, gstNumber: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-gray-700">Phone</label>
                  <input
                    value={settingsForm.phone}
                    onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-gray-700">Email</label>
                  <input
                    value={settingsForm.email}
                    onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-700">Tagline</label>
                <input
                  value={settingsForm.tagline}
                  onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-700">Opening Hours</label>
                <input
                  value={settingsForm.openingHours}
                  onChange={(e) => setSettingsForm({ ...settingsForm, openingHours: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-700">Restaurant Address</label>
                <textarea
                  rows={2}
                  value={settingsForm.address}
                  onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                  className="input-field resize-none"
                />
              </div>
              <button type="submit" className="btn-primary">
                Save Restaurant Settings
              </button>
            </form>
          )}
        </main>
      </div>

      {/* Add / Edit Food Modal */}
      {foodFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setFoodFormOpen(false)} />
          <form
            onSubmit={handleSaveFood}
            className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-lg font-bold text-gray-900">
                {editingFood ? 'Edit Food Item' : 'Add New Food Item'}
              </h3>
              <button type="button" onClick={() => setFoodFormOpen(false)}>
                <FaTimes className="text-gray-500" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <input
                required
                placeholder="Food Name (e.g. Hyderabadi Chicken Biryani)"
                value={foodForm.name}
                onChange={(e) => setFoodForm({ ...foodForm, name: e.target.value })}
                className="input-field"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={foodForm.category}
                  onChange={(e) => setFoodForm({ ...foodForm, category: e.target.value })}
                  className="input-field"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
                <select
                  value={foodForm.spiceLevel}
                  onChange={(e) => setFoodForm({ ...foodForm, spiceLevel: e.target.value })}
                  className="input-field"
                >
                  <option>None</option>
                  <option>Mild</option>
                  <option>Medium</option>
                  <option>Hot</option>
                  <option>Extra Hot</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  type="number"
                  placeholder="Price (₹)"
                  value={foodForm.price}
                  onChange={(e) => setFoodForm({ ...foodForm, price: e.target.value })}
                  className="input-field"
                />
                <input
                  type="number"
                  placeholder="Original Price (₹)"
                  value={foodForm.originalPrice}
                  onChange={(e) => setFoodForm({ ...foodForm, originalPrice: e.target.value })}
                  className="input-field"
                />
              </div>
              <textarea
                required
                rows={3}
                placeholder="Description..."
                value={foodForm.description}
                onChange={(e) => setFoodForm({ ...foodForm, description: e.target.value })}
                className="input-field resize-none"
              />
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">
                  Image URL or Upload File
                </label>
                <input
                  placeholder="https://..."
                  value={foodForm.image}
                  onChange={(e) => setFoodForm({ ...foodForm, image: e.target.value })}
                  className="input-field mb-2"
                />
                <input type="file" accept="image/*" onChange={handleImageUpload} className="text-xs" />
              </div>
              <div className="flex flex-wrap gap-5 pt-1 text-xs font-semibold text-gray-700">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={foodForm.isVeg}
                    onChange={(e) => setFoodForm({ ...foodForm, isVeg: e.target.checked })}
                    className="accent-emerald-600"
                  />
                  Vegetarian
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={foodForm.available}
                    onChange={(e) => setFoodForm({ ...foodForm, available: e.target.checked })}
                    className="accent-spicy-600"
                  />
                  Available
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={foodForm.isPopular}
                    onChange={(e) => setFoodForm({ ...foodForm, isPopular: e.target.checked })}
                    className="accent-flame-500"
                  />
                  Mark Popular
                </label>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setFoodFormOpen(false)} className="btn-outline">
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                {editingFood ? 'Update Food' : 'Add Food'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

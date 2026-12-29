import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { FaEnvelope, FaEye, FaEyeSlash, FaLock, FaUserShield } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { loginSuccess } from '../redux/slices/authSlice';
import { authApi } from '../services/api';
import { HERO_BANNER } from '../data/mockData';
import Logo from '../components/common/Logo';

export default function LoginPage({ adminMode = false }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectAfterLogin = (role) => {
    const from = location.state?.from;
    if (from && (!from.startsWith('/admin') || role === 'ADMIN')) {
      return navigate(from, { replace: true });
    }
    navigate(role === 'ADMIN' ? '/admin' : '/dashboard', { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!identifier.trim() || !password) {
      const msg = 'Please enter your email/mobile number and password.';
      setErrorMsg(msg);
      return toast.error(msg);
    }

    setLoading(true);
    try {
      const { data } = await authApi.login({
        identifier: identifier.trim(),
        password,
      });

      if (!data?.accessToken || !data?.user) {
        throw new Error('Invalid server response');
      }

      if (adminMode && data.user.role !== 'ADMIN') {
        const msg = 'Access denied. Admin credentials are required for this portal.';
        setErrorMsg(msg);
        return toast.error(msg);
      }

      dispatch(
        loginSuccess({
          user: data.user,
          token: data.accessToken,
          refreshToken: data.refreshToken,
        })
      );
      toast.success(`Welcome back, ${data.user.name}!`);
      redirectAfterLogin(data.user.role);
    } catch (err) {
      let msg;
      if (err.response) {
        msg =
          err.response.data?.message ||
          (err.response.status === 401
            ? 'Invalid email/mobile number or password.'
            : 'Login failed. Please check your credentials.');
      } else {
        msg = 'Cannot reach the backend server. Please ensure Spring Boot is running on port 8080.';
      }
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-[calc(100vh-68px)] lg:grid-cols-2">
      {/* Left Visual */}
      <div className="relative hidden overflow-hidden bg-gray-950 lg:block">
        <img
          src={HERO_BANNER}
          alt="SPICY FOOD feast"
          className="h-full w-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/50 to-transparent" />
        <div className="absolute bottom-12 left-10 right-10 text-white">
          <Logo light size="lg" />
          <h2 className="mt-6 font-display text-3xl font-bold leading-snug">
            {adminMode
              ? 'Restaurant Command Center — Authorized Personnel Only.'
              : 'Hot spices, live tracking & instant rewards await you.'}
          </h2>
          <p className="mt-2 max-w-md text-sm text-gray-300">
            {adminMode
              ? 'Sign in with your administrator email and password to manage menu items, orders, payments, and delivery tracking.'
              : 'Sign in to reorder your favourites, apply exclusive coupons, and track your biryani in real time.'}
          </p>
        </div>
      </div>

      {/* Right Form */}
      <div className="flex items-center justify-center bg-gray-50 px-4 py-12 sm:px-8">
        <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-8 shadow-card">
          {adminMode && (
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-gray-900 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-flame-400">
              <FaUserShield /> Admin Portal
            </div>
          )}
          <h1 className="font-display text-2xl font-bold text-gray-900">
            {adminMode ? 'Admin Sign In' : 'Welcome Back'}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {adminMode
              ? 'Enter your admin credentials to access the dashboard'
              : 'Login with your email or mobile number'}
          </p>

          {errorMsg && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                Email or Mobile Number
              </label>
              <div className="relative">
                <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  required
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={adminMode ? 'admin@spicyfood.in' : 'customer@spicyfood.in or +91...'}
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-semibold text-gray-700">Password</label>
                {!adminMode && (
                  <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-spicy-600 hover:underline"
                  >
                    Forgot Password?
                  </Link>
                )}
              </div>
              <div className="relative">
                <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  required
                  type={showPwd ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input-field pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((p) => !p)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                >
                  {showPwd ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading
                ? 'Verifying credentials...'
                : adminMode
                ? 'Sign In to Admin Dashboard'
                : 'Login to SPICY FOOD'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            {adminMode ? (
              <>
                Customer account?{' '}
                <Link to="/login" className="font-bold text-spicy-600 hover:underline">
                  Go to Customer Login
                </Link>
              </>
            ) : (
              <>
                New to SPICY FOOD?{' '}
                <Link to="/register" className="font-bold text-spicy-600 hover:underline">
                  Create an account
                </Link>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

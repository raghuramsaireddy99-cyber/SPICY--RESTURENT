import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  FaBars,
  FaShoppingCart,
  FaSignOutAlt,
  FaTachometerAlt,
  FaTimes,
  FaUserShield,
} from 'react-icons/fa';
import Logo from './Logo';
import { logout } from '../../redux/slices/authSlice';
import { selectCartCount, setCartDrawerOpen } from '../../redux/slices/cartSlice';
import { getInitials } from '../../utils/format';
import toast from 'react-hot-toast';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenu, setProfileMenu] = useState(false);
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const cartCount = useSelector(selectCartCount);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Menu', to: '/menu' },
    { label: 'About Us', to: '/#about' },
    { label: 'Offers', to: '/#offers' },
    { label: 'Contact', to: '/#contact' },
  ];

  const handleNavClick = (to) => {
    setMobileOpen(false);
    if (to.startsWith('/#')) {
      const id = to.replace('/#', '');
      if (location.pathname !== '/') {
        navigate('/');
        setTimeout(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    setProfileMenu(false);
    toast.success('Logged out successfully');
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Logo />

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) =>
            link.to.startsWith('/#') ? (
              <button
                key={link.label}
                onClick={() => handleNavClick(link.to)}
                className="text-sm font-semibold text-gray-700 transition hover:text-spicy-600"
              >
                {link.label}
              </button>
            ) : (
              <NavLink
                key={link.label}
                to={link.to}
                className={({ isActive }) =>
                  `text-sm font-semibold transition hover:text-spicy-600 ${
                    isActive ? 'text-spicy-600' : 'text-gray-700'
                  }`
                }
              >
                {link.label}
              </NavLink>
            )
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          {/* Cart */}
          <button
            onClick={() => dispatch(setCartDrawerOpen(true))}
            aria-label="Open Cart"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 transition hover:border-spicy-300 hover:bg-spicy-50 hover:text-spicy-600"
          >
            <FaShoppingCart className="text-base" />
            {cartCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-spicy-600 px-1 text-[10px] font-bold text-white shadow">
                {cartCount}
              </span>
            )}
          </button>

          {isAuthenticated ? (
            <div className="relative hidden sm:block">
              <button
                onClick={() => setProfileMenu((prev) => !prev)}
                className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white py-1.5 pl-1.5 pr-3 text-sm font-semibold text-gray-800 transition hover:border-spicy-300"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-spicy-600 to-flame-500 text-xs font-bold text-white">
                  {getInitials(user?.name)}
                </span>
                <span className="max-w-[110px] truncate">{user?.name?.split(' ')[0]}</span>
              </button>

              {profileMenu && (
                <div
                  onMouseLeave={() => setProfileMenu(false)}
                  className="absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-gray-100 bg-white p-1.5 shadow-xl"
                >
                  <div className="border-b border-gray-100 px-3 py-2">
                    <p className="truncate text-sm font-bold text-gray-900">{user?.name}</p>
                    <p className="truncate text-xs text-gray-500">{user?.email}</p>
                  </div>
                  <Link
                    to={user?.role === 'ADMIN' ? '/admin' : '/dashboard'}
                    onClick={() => setProfileMenu(false)}
                    className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-gray-700 hover:bg-spicy-50 hover:text-spicy-700"
                  >
                    {user?.role === 'ADMIN' ? <FaUserShield /> : <FaTachometerAlt />}
                    {user?.role === 'ADMIN' ? 'Admin Dashboard' : 'My Dashboard'}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    <FaSignOutAlt /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="btn-outline !px-4 !py-2">
                Login
              </Link>
              <Link to="/register" className="btn-primary !px-4 !py-2">
                Register
              </Link>
            </div>
          )}

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-700 lg:hidden"
          >
            {mobileOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-gray-100 bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((link) =>
              link.to.startsWith('/#') ? (
                <button
                  key={link.label}
                  onClick={() => handleNavClick(link.to)}
                  className="rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-gray-700 hover:bg-spicy-50 hover:text-spicy-600"
                >
                  {link.label}
                </button>
              ) : (
                <Link
                  key={link.label}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-700 hover:bg-spicy-50 hover:text-spicy-600"
                >
                  {link.label}
                </Link>
              )
            )}
          </div>
          <div className="mt-4 flex flex-col gap-2 border-t border-gray-100 pt-4">
            {isAuthenticated ? (
              <>
                <Link
                  to={user?.role === 'ADMIN' ? '/admin' : '/dashboard'}
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full"
                >
                  {user?.role === 'ADMIN' ? 'Admin Dashboard' : 'My Dashboard'}
                </Link>
                <button onClick={handleLogout} className="btn-outline w-full">
                  Logout
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-outline">
                  Login
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary">
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  FaClock,
  FaEnvelope,
  FaFacebookF,
  FaInstagram,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaTwitter,
  FaYoutube,
} from 'react-icons/fa';
import Logo from './Logo';

export default function Footer() {
  const settings = useSelector((state) => state.restaurant.settings);

  return (
    <footer className="bg-gray-950 text-gray-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Logo light />
            <p className="text-sm leading-relaxed text-gray-400">
              {settings.tagline}. Freshly ground spices, handpicked ingredients, and blazing fast delivery right to your doorstep.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {[
                { Icon: FaInstagram, href: settings.social?.instagram, label: 'Instagram' },
                { Icon: FaFacebookF, href: settings.social?.facebook, label: 'Facebook' },
                { Icon: FaTwitter, href: settings.social?.twitter, label: 'Twitter' },
                { Icon: FaYoutube, href: settings.social?.youtube, label: 'YouTube' },
              ].map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href || '#'}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-gray-200 transition hover:bg-spicy-600 hover:text-white"
                >
                  <Icon className="text-sm" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Home', to: '/' },
                { label: 'Explore Menu', to: '/menu' },
                { label: 'Special Offers', to: '/#offers' },
                { label: 'Customer Dashboard', to: '/dashboard' },
                { label: 'Admin Portal', to: '/admin' },
              ].map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-gray-400 transition hover:text-flame-400">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              Information
            </h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Privacy Policy', to: '/privacy-policy' },
                { label: 'Terms & Conditions', to: '/terms' },
                { label: 'Track My Order', to: '/dashboard/tracking' },
                { label: 'Create Account', to: '/register' },
                { label: 'Customer Support', to: '/dashboard/support' },
              ].map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-gray-400 transition hover:text-flame-400">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              Contact & Location
            </h4>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-start gap-3">
                <FaMapMarkerAlt className="mt-1 shrink-0 text-flame-400" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <FaPhoneAlt className="shrink-0 text-flame-400" />
                <span>{settings.phone}</span>
              </li>
              <li className="flex items-center gap-3">
                <FaEnvelope className="shrink-0 text-flame-400" />
                <span>{settings.email}</span>
              </li>
              <li className="flex items-center gap-3">
                <FaClock className="shrink-0 text-flame-400" />
                <span>{settings.openingHours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-gray-500 sm:flex-row">
          <p>© {new Date().getFullYear()} {settings.name}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link to="/privacy-policy" className="hover:text-gray-300">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-gray-300">
              Terms & Conditions
            </Link>
            <span>GSTIN: {settings.gstNumber}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

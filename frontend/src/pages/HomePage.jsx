import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  FaArrowRight,
  FaAward,
  FaCheckCircle,
  FaClock,
  FaCopy,
  FaEnvelope,
  FaFire,
  FaLeaf,
  FaMapMarkerAlt,
  FaPaperPlane,
  FaPhoneAlt,
  FaQuoteLeft,
  FaShippingFast,
  FaStar,
  FaTags,
  FaUtensils,
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import { ABOUT_IMAGE, HERO_BANNER } from '../data/mockData';
import FoodCard from '../components/common/FoodCard';
import FoodDetailModal from '../components/common/FoodDetailModal';

export default function HomePage() {
  const { foods, categories, coupons, reviews, settings } = useSelector((state) => state.restaurant);
  const [selectedFood, setSelectedFood] = useState(null);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const navigate = useNavigate();

  const popularFoods = foods.filter((f) => f.isPopular).slice(0, 8);

  const handleCopyCoupon = (code) => {
    navigator.clipboard?.writeText(code);
    toast.success(`Coupon ${code} copied! Apply it at checkout.`, { icon: '🎟️' });
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    toast.success('Thank you! Our team will respond within 15 minutes.');
    setContactForm({ name: '', email: '', phone: '', message: '' });
  };

  return (
    <div className="overflow-x-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[590px] w-full overflow-hidden bg-gray-950 text-white lg:min-h-[650px]">
        <img
          src={HERO_BANNER}
          alt="SPICY FOOD signature dishes"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-gray-950/95 via-gray-950/75 to-gray-950/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950/70 via-transparent to-transparent" />

        <div className="relative mx-auto flex min-h-[590px] max-w-7xl items-center px-4 py-20 sm:px-6 lg:min-h-[650px] lg:px-8">
          <div className="max-w-2xl animate-slide-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-flame-400/40 bg-spicy-600/20 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-flame-300 backdrop-blur-sm">
              <FaFire className="text-flame-400" /> Hyderabad's #1 Authentic Spice Kitchen
            </span>

            <h1 className="mt-5 font-display text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
              Welcome to{' '}
              <span className="bg-gradient-to-r from-spicy-400 via-flame-400 to-amber-300 bg-clip-text text-transparent">
                SPICY FOOD
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-lg font-medium text-gray-200 sm:text-xl">
              Taste the Real Spice, Enjoy the Real Flavour
            </p>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-gray-300">
              Handcrafted biryanis, fiery starters, creamy curries, wood-fired pizzas, and cold-pressed juices — prepared fresh and delivered piping hot with live tracking.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/menu" className="btn-primary !px-7 !py-3.5 text-base shadow-glow">
                Order Now <FaArrowRight />
              </Link>
              <a
                href="#popular"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-7 py-3.5 text-base font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                Explore Menu
              </a>
            </div>

            {/* Trust Stats */}
            <div className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t border-white/15 pt-6">
              <div>
                <p className="text-2xl font-extrabold text-white">4.9★</p>
                <p className="text-xs text-gray-300">12,500+ Reviews</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-white">25 Min</p>
                <p className="text-xs text-gray-300">Avg. Delivery</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-white">50+</p>
                <p className="text-xs text-gray-300">Signature Dishes</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FOOD CATEGORIES */}
      <section className="bg-gray-50/70 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="badge-flame">
                <FaUtensils /> Browse by Craving
              </span>
              <h2 className="section-title mt-2">Food Categories</h2>
            </div>
            <Link
              to="/menu"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-spicy-600 hover:text-spicy-700"
            >
              View Full Menu <FaArrowRight />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => navigate(`/menu?category=${encodeURIComponent(cat.name)}`)}
                className="card group flex flex-col items-center p-5 text-center hover:-translate-y-1 hover:border-spicy-200 hover:shadow-card-hover"
              >
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${cat.color} text-2xl shadow-md transition-transform duration-300 group-hover:scale-110`}
                >
                  <span>{cat.emoji}</span>
                </div>
                <h3 className="mt-3 text-sm font-bold text-gray-900 group-hover:text-spicy-600">
                  {cat.name}
                </h3>
                <p className="mt-0.5 text-[11px] font-medium text-gray-500">
                  {foods.filter((f) => f.category === cat.name).length} items
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. POPULAR FOOD ITEMS */}
      <section id="popular" className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="badge-spicy">
                <FaFire /> Customer Favourites
              </span>
              <h2 className="section-title mt-2">Popular Food Items</h2>
              <p className="mt-2 max-w-xl text-sm text-gray-500">
                From Hyderabadi Chicken Biryani and Chicken 65 to wood-fired Pizza, Burgers & Fresh Juices.
              </p>
            </div>
            <Link to="/menu" className="btn-secondary">
              Explore All ({foods.length}) <FaArrowRight />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {popularFoods.map((food) => (
              <FoodCard key={food.id} food={food} onOpenDetail={setSelectedFood} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. SPECIAL OFFERS */}
      <section id="offers" className="relative overflow-hidden bg-gradient-to-br from-spicy-700 via-spicy-600 to-flame-500 py-16 text-white lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white backdrop-blur">
                <FaTags /> Exclusive Deals
              </span>
              <h2 className="mt-3 font-display text-3xl font-bold md:text-4xl">
                Special Offers & Coupons
              </h2>
              <p className="mt-2 text-sm text-white/85">
                Grab instant discount coupons, combo offers & grand festival deals.
              </p>
            </div>
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-spicy-700 shadow-lg transition hover:bg-amber-50"
            >
              Order with Discount <FaArrowRight />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {coupons.filter((c) => c.active).map((coupon) => (
              <div
                key={coupon.id}
                className="flex flex-col justify-between rounded-2xl border border-white/25 bg-white/10 p-5 backdrop-blur-md transition hover:-translate-y-1 hover:bg-white/15"
              >
                <div>
                  <span className="inline-block rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-extrabold text-gray-900">
                    {coupon.badge || 'OFFER'}
                  </span>
                  <h3 className="mt-3 text-lg font-extrabold">{coupon.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-white/85">{coupon.description}</p>
                </div>
                <div className="mt-5 flex items-center justify-between rounded-xl border border-dashed border-white/50 bg-black/20 px-3.5 py-2.5">
                  <span className="font-mono text-sm font-extrabold tracking-widest text-amber-200">
                    {coupon.code}
                  </span>
                  <button
                    onClick={() => handleCopyCoupon(coupon.code)}
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-spicy-700 transition hover:bg-amber-100"
                  >
                    <FaCopy /> Copy
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. ABOUT RESTAURANT */}
      <section id="about" className="bg-white py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="relative">
            <div className="overflow-hidden rounded-3xl shadow-2xl">
              <img
                src={ABOUT_IMAGE}
                alt="SPICY FOOD kitchen and chefs"
                className="h-[420px] w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -right-4 hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-xl sm:block">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-spicy-600 to-flame-500 text-xl text-white">
                  <FaAward />
                </div>
                <div>
                  <p className="text-lg font-extrabold text-gray-900">10+ Years</p>
                  <p className="text-xs font-medium text-gray-500">Culinary Excellence</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <span className="badge-spicy">
              <FaUtensils /> About SPICY FOOD
            </span>
            <h2 className="section-title mt-3">
              Crafted with Passion, Served with Real Spice
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-gray-600">
              Founded in the heart of Hyderabad, <strong>SPICY FOOD</strong> brings together royal Deccan dum cooking, fiery South Indian starters, smoky Indo-Chinese wok flavours, and modern fast food favorites under one roof. Every masala is roasted and ground in-house daily.
            </p>

            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              {[
                {
                  icon: FaLeaf,
                  title: 'Fresh Ingredients',
                  desc: 'Farm-fresh veggies, cold-pressed oils & zero artificial colours.',
                },
                {
                  icon: FaFire,
                  title: 'Our Speciality',
                  desc: 'Hand-ground spice blends & clay-pot slow-cooked dum biryanis.',
                },
                {
                  icon: FaShippingFast,
                  title: 'Live Tracking',
                  desc: 'Insulated hot bags with real-time GPS delivery tracking.',
                },
                {
                  icon: FaCheckCircle,
                  title: '100% Satisfaction',
                  desc: 'Hygienic open kitchen rated 4.9★ by over 12,500 food lovers.',
                },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="rounded-2xl border border-gray-100 bg-gray-50/70 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-spicy-100 text-spicy-600">
                    <Icon />
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-gray-900">{title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-gray-500">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. CUSTOMER REVIEWS */}
      <section className="bg-gray-50 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="badge-flame">
              <FaStar /> Customer Love
            </span>
            <h2 className="section-title mt-2">What Our Customers Say</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-gray-500">
              Real stories from spicy food lovers who order from us every week.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {reviews.slice(0, 4).map((rev) => (
              <div key={rev.id} className="card flex flex-col justify-between p-6">
                <div>
                  <FaQuoteLeft className="text-2xl text-spicy-200" />
                  <div className="mt-3 flex items-center gap-1 text-amber-400">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <FaStar key={i} className="text-sm" />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-gray-600">"{rev.comment}"</p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                  <div>
                    <p className="text-sm font-bold text-gray-900">{rev.name}</p>
                    <p className="text-xs text-gray-500">{rev.role}</p>
                  </div>
                  <span className="rounded-full bg-spicy-50 px-2.5 py-1 text-[10px] font-semibold text-spicy-700">
                    {rev.date}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. RESTAURANT LOCATION & 8. CONTACT SECTION */}
      <section id="contact" className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="badge-spicy">
              <FaMapMarkerAlt /> Visit or Reach Us
            </span>
            <h2 className="section-title mt-2">Location & Contact</h2>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            {/* Map & Details */}
            <div className="flex flex-col gap-5">
              <div className="overflow-hidden rounded-3xl border border-gray-200 shadow-card">
                <iframe
                  title="SPICY FOOD Location"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=78.4282%2C17.3980%2C78.4682%2C17.4280&layer=mapnik&marker=17.4126%2C78.4482"
                  className="h-72 w-full border-0"
                  loading="lazy"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="card p-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-spicy-50 text-spicy-600">
                      <FaMapMarkerAlt />
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase text-gray-400">Address</p>
                      <p className="text-xs font-semibold text-gray-800">{settings.address}</p>
                    </div>
                  </div>
                </div>
                <div className="card p-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-flame-50 text-flame-600">
                      <FaClock />
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase text-gray-400">Hours</p>
                      <p className="text-xs font-semibold text-gray-800">{settings.openingHours}</p>
                    </div>
                  </div>
                </div>
                <div className="card p-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <FaPhoneAlt />
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase text-gray-400">Phone</p>
                      <p className="text-xs font-semibold text-gray-800">{settings.phone}</p>
                    </div>
                  </div>
                </div>
                <div className="card p-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <FaEnvelope />
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase text-gray-400">Email</p>
                      <p className="text-xs font-semibold text-gray-800">{settings.email}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <form onSubmit={handleContactSubmit} className="card p-7">
              <h3 className="text-xl font-bold text-gray-900">Send us a Message</h3>
              <p className="mt-1 text-sm text-gray-500">
                Party catering, bulk orders, feedback, or table bookings — we'd love to hear from you!
              </p>

              <div className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-gray-700">Full Name</label>
                  <input
                    required
                    type="text"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    placeholder="Your name"
                    className="input-field"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-gray-700">Email</label>
                    <input
                      required
                      type="email"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      placeholder="you@example.com"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-gray-700">Mobile Number</label>
                    <input
                      required
                      type="tel"
                      value={contactForm.phone}
                      onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="input-field"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-gray-700">Message</label>
                  <textarea
                    required
                    rows={4}
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    placeholder="Tell us how we can help you..."
                    className="input-field resize-none"
                  />
                </div>
                <button type="submit" className="btn-primary w-full py-3">
                  <FaPaperPlane /> Send Message
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      <FoodDetailModal food={selectedFood} onClose={() => setSelectedFood(null)} />
    </div>
  );
}

import { Link } from 'react-router-dom';

export default function PolicyPage({ type = 'privacy' }) {
  const isPrivacy = type === 'privacy';
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="card p-8 sm:p-10">
        <span className="badge-spicy">SPICY FOOD Legal</span>
        <h1 className="mt-3 font-display text-3xl font-bold text-gray-900">
          {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
        </h1>
        <p className="mt-2 text-xs text-gray-500">Last updated: December 2026</p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-gray-600">
          {isPrivacy ? (
            <>
              <p>
                SPICY FOOD respects your privacy and protects your personal data with industry-standard encryption, BCrypt password hashing, and JWT-secured sessions.
              </p>
              <h2 className="text-base font-bold text-gray-900">1. Information We Collect</h2>
              <p>
                We collect your name, email address, phone number, delivery addresses, and order preferences strictly to process orders, generate GST invoices, and provide live order tracking.
              </p>
              <h2 className="text-base font-bold text-gray-900">2. Payment Security</h2>
              <p>
                All online payments are processed securely through Razorpay. We never store your full card numbers, CVV, or UPI PIN on our servers.
              </p>
              <h2 className="text-base font-bold text-gray-900">3. Delivery Location</h2>
              <p>
                Location coordinates are used solely to show estimated arrival times and deliver your order accurately.
              </p>
            </>
          ) : (
            <>
              <p>
                By ordering from SPICY FOOD, you agree to the following terms governing food preparation, delivery, payments, and refunds.
              </p>
              <h2 className="text-base font-bold text-gray-900">1. Orders & Pricing</h2>
              <p>
                All menu prices are listed in INR and exclude applicable GST (5%) and delivery fees (waived on orders above ₹499).
              </p>
              <h2 className="text-base font-bold text-gray-900">2. Cancellations & Refunds</h2>
              <p>
                Orders may be cancelled before food preparation begins. Eligible refunds are initiated immediately to the original payment method.
              </p>
              <h2 className="text-base font-bold text-gray-900">3. Coupons & Offers</h2>
              <p>
                Promotional coupons cannot be combined unless explicitly stated and are subject to minimum order value and expiry dates.
              </p>
            </>
          )}
        </div>

        <Link to="/" className="btn-secondary mt-8">
          Back to Home
        </Link>
      </div>
    </div>
  );
}

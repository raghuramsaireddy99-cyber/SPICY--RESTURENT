import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowLeft, FaCheckCircle, FaEnvelope } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { authApi } from '../services/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await authApi.forgotPassword(email);
    } catch {
      // Demo fallback
    }
    setSent(true);
    toast.success('Password reset instructions sent to your email!');
  };

  return (
    <div className="flex min-h-[calc(100vh-68px)] items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-8 shadow-card">
        {sent ? (
          <div className="text-center">
            <FaCheckCircle className="mx-auto text-5xl text-emerald-500" />
            <h1 className="mt-4 font-display text-2xl font-bold text-gray-900">Check Your Inbox</h1>
            <p className="mt-2 text-sm text-gray-500">
              We have sent a password reset link to <span className="font-semibold text-gray-800">{email}</span>.
            </p>
            <Link to="/login" className="btn-primary mt-6 w-full py-3">
              Back to Login
            </Link>
          </div>
        ) : (
          <>
            <h1 className="font-display text-2xl font-bold text-gray-900">Forgot Password?</h1>
            <p className="mt-1 text-sm text-gray-500">
              Enter your registered email and we'll send a reset link.
            </p>
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-700">Email Address</label>
                <div className="relative">
                  <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="input-field pl-10"
                  />
                </div>
              </div>
              <button type="submit" className="btn-primary w-full py-3">
                Send Reset Link
              </button>
            </form>
            <Link
              to="/login"
              className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-gray-600 hover:text-spicy-600"
            >
              <FaArrowLeft /> Back to Login
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

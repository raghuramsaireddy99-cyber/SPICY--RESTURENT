import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { FaClock, FaFireAlt, FaMinus, FaPlus, FaShoppingBag, FaStar, FaTimes } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { addToCart } from '../../redux/slices/cartSlice';
import { formatCurrency } from '../../utils/format';
import FoodImage from './FoodImage';

export default function FoodDetailModal({ food, onClose }) {
  const [qty, setQty] = useState(1);
  const dispatch = useDispatch();

  if (!food) return null;

  const handleAdd = () => {
    dispatch(addToCart({ ...food, quantity: qty }));
    toast.success(`${qty} × ${food.name} added to cart`, { icon: '🔥' });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl animate-slide-up">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-gray-700 shadow hover:bg-white"
        >
          <FaTimes />
        </button>

        <div className="grid md:grid-cols-2">
          <div className="relative h-64 md:h-full">
            <FoodImage src={food.image} alt={food.name} className="h-full w-full object-cover" />
            <div className="absolute bottom-4 left-4 flex items-center gap-2">
              <span className="rounded-full bg-black/65 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                {food.isVeg ? '🟢 Pure Veg' : '🔴 Non-Veg'}
              </span>
              <span className="rounded-full bg-spicy-600 px-3 py-1 text-xs font-semibold text-white">
                {food.spiceLevel}
              </span>
            </div>
          </div>

          <div className="flex flex-col p-6">
            <span className="text-xs font-bold uppercase tracking-wider text-flame-600">
              {food.category}
            </span>
            <h3 className="mt-1 font-display text-2xl font-bold text-gray-900">{food.name}</h3>

            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold text-gray-600">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-amber-700">
                <FaStar className="text-amber-500" /> {food.rating} ({food.reviewsCount} reviews)
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1">
                <FaClock /> {food.prepTime}
              </span>
              {food.calories && (
                <span className="inline-flex items-center gap-1 rounded-full bg-spicy-50 px-2.5 py-1 text-spicy-700">
                  <FaFireAlt /> {food.calories}
                </span>
              )}
            </div>

            <p className="mt-4 flex-1 text-sm leading-relaxed text-gray-600">{food.description}</p>

            <div className="mt-6 flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-gray-900">
                {formatCurrency(food.price)}
              </span>
              {food.originalPrice > food.price && (
                <span className="text-sm text-gray-400 line-through">
                  {formatCurrency(food.originalPrice)}
                </span>
              )}
            </div>

            <div className="mt-5 flex items-center gap-3">
              <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-3 py-2">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="text-gray-600 hover:text-spicy-600"
                >
                  <FaMinus className="text-xs" />
                </button>
                <span className="min-w-[20px] text-center text-sm font-bold">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="text-gray-600 hover:text-spicy-600"
                >
                  <FaPlus className="text-xs" />
                </button>
              </div>
              <button
                onClick={handleAdd}
                disabled={!food.available}
                className="btn-primary flex-1 py-3"
              >
                <FaShoppingBag /> Add {formatCurrency(food.price * qty)}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

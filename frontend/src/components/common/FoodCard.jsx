import { useDispatch, useSelector } from 'react-redux';
import { FaHeart, FaMinus, FaPlus, FaRegHeart, FaShoppingBag, FaStar, FaFireAlt } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { addToCart, updateQuantity } from '../../redux/slices/cartSlice';
import { toggleWishlist } from '../../redux/slices/authSlice';
import { formatCurrency } from '../../utils/format';
import FoodImage from './FoodImage';

export default function FoodCard({ food, onOpenDetail }) {
  const dispatch = useDispatch();
  const cartItem = useSelector((state) => state.cart.items.find((i) => i.id === food.id));
  const wishlist = useSelector((state) => state.auth.wishlist);
  const isWishlisted = wishlist.includes(food.id);

  const handleAdd = (e) => {
    e.stopPropagation();
    dispatch(addToCart(food));
    toast.success(`${food.name} added to cart`, { icon: '🔥' });
  };

  const handleQty = (e, delta) => {
    e.stopPropagation();
    dispatch(updateQuantity({ id: food.id, quantity: (cartItem?.quantity || 0) + delta }));
  };

  const handleWishlist = (e) => {
    e.stopPropagation();
    dispatch(toggleWishlist(food.id));
    toast(isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist', {
      icon: isWishlisted ? '💔' : '❤️',
    });
  };

  const spiceCount =
    food.spiceLevel === 'Extra Hot' ? 3 : food.spiceLevel === 'Hot' ? 2 : food.spiceLevel === 'Medium' ? 1 : 0;

  return (
    <div
      onClick={() => onOpenDetail?.(food)}
      className="card group flex h-full cursor-pointer flex-col overflow-hidden hover:-translate-y-1 hover:border-spicy-100 hover:shadow-card-hover"
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden bg-gray-100">
        <FoodImage
          src={food.image}
          alt={food.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

        {/* Veg / Non-Veg + Discount Badge */}
        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span
            title={food.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
            className={`flex h-5 w-5 items-center justify-center rounded border-2 bg-white shadow-sm ${
              food.isVeg ? 'border-emerald-600' : 'border-red-600'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${food.isVeg ? 'bg-emerald-600' : 'bg-red-600'}`}
            />
          </span>
          {food.originalPrice > food.price && (
            <span className="rounded-full bg-spicy-600 px-2.5 py-0.5 text-[10px] font-bold text-white shadow">
              {Math.round(((food.originalPrice - food.price) / food.originalPrice) * 100)}% OFF
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          onClick={handleWishlist}
          aria-label="Toggle wishlist"
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-sm shadow backdrop-blur transition hover:scale-110 hover:bg-white"
        >
          {isWishlisted ? (
            <FaHeart className="text-spicy-600" />
          ) : (
            <FaRegHeart className="text-gray-600" />
          )}
        </button>

        {/* Rating + Prep Time */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-semibold text-white">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 backdrop-blur-sm">
            <FaStar className="text-amber-400" />
            {food.rating?.toFixed(1) || '4.8'}
          </span>
          <span className="rounded-full bg-black/55 px-2.5 py-1 backdrop-blur-sm">
            {food.prepTime || '20 mins'}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-flame-600">
            {food.category}
          </span>
          {spiceCount > 0 && (
            <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-spicy-600" title={`Spice: ${food.spiceLevel}`}>
              {Array.from({ length: spiceCount }).map((_, idx) => (
                <FaFireAlt key={idx} className="text-spicy-500" />
              ))}
            </span>
          )}
        </div>

        <h3 className="text-base font-bold text-gray-900 transition-colors group-hover:text-spicy-600">
          {food.name}
        </h3>
        <p className="mt-1 line-clamp-2 flex-1 text-xs leading-relaxed text-gray-500">
          {food.description}
        </p>

        {/* Price + Action */}
        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-extrabold text-gray-900">{formatCurrency(food.price)}</span>
            {food.originalPrice > food.price && (
              <span className="text-xs text-gray-400 line-through">
                {formatCurrency(food.originalPrice)}
              </span>
            )}
          </div>

          {!food.available ? (
            <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-500">
              Sold Out
            </span>
          ) : cartItem ? (
            <div className="flex items-center gap-2 rounded-xl bg-spicy-600 px-2 py-1 text-white shadow-sm">
              <button
                onClick={(e) => handleQty(e, -1)}
                className="flex h-6 w-6 items-center justify-center rounded-lg hover:bg-white/20"
              >
                <FaMinus className="text-[10px]" />
              </button>
              <span className="min-w-[18px] text-center text-xs font-bold">{cartItem.quantity}</span>
              <button
                onClick={(e) => handleQty(e, 1)}
                className="flex h-6 w-6 items-center justify-center rounded-lg hover:bg-white/20"
              >
                <FaPlus className="text-[10px]" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleAdd}
              className="inline-flex items-center gap-1.5 rounded-xl bg-spicy-50 px-3.5 py-2 text-xs font-bold text-spicy-700 transition hover:bg-spicy-600 hover:text-white"
            >
              <FaShoppingBag /> Add
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

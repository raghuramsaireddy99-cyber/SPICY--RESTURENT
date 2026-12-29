import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { FaArrowRight, FaMinus, FaPlus, FaShoppingBag, FaTimes, FaTrash } from 'react-icons/fa';
import {
  removeFromCart,
  setCartDrawerOpen,
  updateQuantity,
} from '../../redux/slices/cartSlice';
import { calculateOrderTotals, formatCurrency } from '../../utils/format';
import FoodImage from './FoodImage';

export default function CartDrawer() {
  const { items, appliedCoupon, drawerOpen } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  if (!drawerOpen) return null;

  const { subtotal, tax, deliveryCharge, discount, grandTotal } = calculateOrderTotals(
    items,
    appliedCoupon
  );

  const handleCheckout = () => {
    dispatch(setCartDrawerOpen(false));
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => dispatch(setCartDrawerOpen(false))}
      />
      <aside className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-spicy-50 text-spicy-600">
              <FaShoppingBag />
            </span>
            <div>
              <h3 className="text-base font-bold text-gray-900">Your Cart</h3>
              <p className="text-xs text-gray-500">
                {items.reduce((s, i) => s + i.quantity, 0)} items selected
              </p>
            </div>
          </div>
          <button
            onClick={() => dispatch(setCartDrawerOpen(false))}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
          >
            <FaTimes />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-spicy-50 text-3xl text-spicy-500">
                <FaShoppingBag />
              </div>
              <h4 className="text-lg font-bold text-gray-900">Your cart is empty</h4>
              <p className="mt-1 max-w-xs text-sm text-gray-500">
                Explore our sizzling menu and add your favourite spicy dishes!
              </p>
              <button
                onClick={() => {
                  dispatch(setCartDrawerOpen(false));
                  navigate('/menu');
                }}
                className="btn-primary mt-6"
              >
                Explore Menu
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {subtotal < 499 && (
                <div className="rounded-xl border border-flame-200 bg-flame-50 px-3.5 py-2.5 text-xs font-medium text-flame-800">
                  Add <span className="font-bold">{formatCurrency(499 - subtotal)}</span> more for{' '}
                  <span className="font-bold text-emerald-700">FREE delivery!</span>
                </div>
              )}

              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3.5 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm"
                >
                  <FoodImage
                    src={item.image}
                    alt={item.name}
                    className="h-20 w-20 shrink-0 rounded-xl object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-gray-900">{item.name}</h4>
                        <p className="text-xs text-gray-500">{formatCurrency(item.price)} each</p>
                      </div>
                      <button
                        onClick={() => dispatch(removeFromCart(item.id))}
                        className="text-gray-400 transition hover:text-red-600"
                        title="Remove"
                      >
                        <FaTrash className="text-xs" />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-2 rounded-lg border border-gray-200 px-1.5 py-1">
                        <button
                          onClick={() =>
                            dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }))
                          }
                          className="flex h-5 w-5 items-center justify-center rounded text-gray-600 hover:bg-spicy-50 hover:text-spicy-600"
                        >
                          <FaMinus className="text-[10px]" />
                        </button>
                        <span className="min-w-[20px] text-center text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))
                          }
                          className="flex h-5 w-5 items-center justify-center rounded text-gray-600 hover:bg-spicy-50 hover:text-spicy-600"
                        >
                          <FaPlus className="text-[10px]" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-gray-900">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Summary */}
        {items.length > 0 && (
          <div className="border-t border-gray-100 bg-gray-50/70 px-6 py-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span className="font-medium text-gray-900">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>GST (5%)</span>
                <span>{formatCurrency(tax)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery</span>
                <span className={deliveryCharge === 0 ? 'font-semibold text-emerald-600' : ''}>
                  {deliveryCharge === 0 ? 'FREE' : formatCurrency(deliveryCharge)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span>- {formatCurrency(discount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-extrabold text-gray-900">
                <span>Grand Total</span>
                <span className="text-spicy-600">{formatCurrency(grandTotal)}</span>
              </div>
            </div>

            <button onClick={handleCheckout} className="btn-primary mt-4 w-full py-3">
              Proceed to Checkout <FaArrowRight />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

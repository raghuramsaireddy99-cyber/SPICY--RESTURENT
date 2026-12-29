import {
  FaBoxOpen,
  FaCheck,
  FaClipboardCheck,
  FaFire,
  FaMapMarkerAlt,
  FaMotorcycle,
  FaStore,
  FaTimesCircle,
} from 'react-icons/fa';
import { ORDER_STATUSES, formatDateTime } from '../../utils/format';

const STEP_ICONS = {
  'Order Placed': FaClipboardCheck,
  'Order Confirmed': FaCheck,
  'Food Preparation': FaFire,
  'Ready for Pickup': FaBoxOpen,
  'Out for Delivery': FaMotorcycle,
  Delivered: FaMapMarkerAlt,
};

export default function OrderTracker({ order, restaurantSettings }) {
  if (!order) return null;

  const isCancelled = order.status === 'Cancelled';
  const currentStepIdx = ORDER_STATUSES.indexOf(order.status);
  const progress = order.deliveryLocation?.progress ?? (currentStepIdx + 1) * 16;

  return (
    <div className="space-y-6">
      {/* Status Banner */}
      <div
        className={`flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center ${
          isCancelled
            ? 'bg-red-50 text-red-800 border border-red-200'
            : 'bg-gradient-to-r from-spicy-600 to-flame-500 text-white shadow-md'
        }`}
      >
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider opacity-90">
            {isCancelled ? <FaTimesCircle /> : <FaMotorcycle className="animate-bounce" />}
            Order #{order.id}
          </div>
          <h3 className="mt-1 text-xl font-extrabold">{order.status}</h3>
          <p className="mt-0.5 text-xs opacity-90">
            {isCancelled
              ? 'This order has been cancelled.'
              : order.status === 'Delivered'
              ? 'Delivered safely! Enjoy your delicious meal.'
              : `Estimated arrival: ${order.deliveryLocation?.eta || '20 mins'} • Partner: ${order.deliveryPersonName || 'Assigning shortly'}`}
          </p>
        </div>
        {!isCancelled && (
          <div className="rounded-xl bg-white/15 px-4 py-2.5 text-center backdrop-blur">
            <p className="text-[10px] font-semibold uppercase tracking-wider opacity-85">
              Live Progress
            </p>
            <p className="text-2xl font-extrabold">{progress}%</p>
          </div>
        )}
      </div>

      {/* Horizontal Visual Stepper */}
      {!isCancelled && (
        <div className="card p-5">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {ORDER_STATUSES.map((status, idx) => {
              const Icon = STEP_ICONS[status] || FaCheck;
              const completed = idx <= currentStepIdx;
              const current = idx === currentStepIdx;
              return (
                <div key={status} className="relative flex flex-col items-center text-center">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-full border-2 text-sm transition-all ${
                      current
                        ? 'scale-110 border-spicy-600 bg-spicy-600 text-white shadow-lg shadow-spicy-600/30 ring-4 ring-spicy-100'
                        : completed
                        ? 'border-emerald-500 bg-emerald-500 text-white'
                        : 'border-gray-200 bg-gray-50 text-gray-400'
                    }`}
                  >
                    <Icon />
                  </div>
                  <p
                    className={`mt-2.5 text-[11px] font-bold leading-tight ${
                      current ? 'text-spicy-700' : completed ? 'text-gray-900' : 'text-gray-400'
                    }`}
                  >
                    {status}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Simulated Live Route Map */}
      {!isCancelled && (
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3">
            <div>
              <h4 className="text-sm font-bold text-gray-900">Live Delivery Map</h4>
              <p className="text-xs text-gray-500">
                Google Maps API Ready • Coordinates:{' '}
                {order.deliveryLocation?.lat?.toFixed(4) || '17.4126'},{' '}
                {order.deliveryLocation?.lng?.toFixed(4) || '78.4482'}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              Live GPS
            </span>
          </div>

          <div className="relative h-64 w-full bg-gradient-to-br from-emerald-50 via-sky-50 to-amber-50">
            <iframe
              title="Delivery route map"
              src={`https://www.openstreetmap.org/export/embed.html?bbox=78.38%2C17.39%2C78.47%2C17.46&layer=mapnik&marker=${
                order.deliveryLocation?.lat || 17.4126
              }%2C${order.deliveryLocation?.lng || 78.4482}`}
              className="h-full w-full border-0 opacity-90"
            />
            {/* Route progress overlay strip */}
            <div className="absolute bottom-3 left-3 right-3 rounded-xl border border-white/80 bg-white/95 p-3 shadow-lg backdrop-blur">
              <div className="flex items-center justify-between text-xs font-semibold text-gray-700">
                <span className="inline-flex items-center gap-1.5 text-spicy-600">
                  <FaStore /> {restaurantSettings?.name || 'SPICY FOOD Kitchen'}
                </span>
                <span className="inline-flex items-center gap-1.5 text-emerald-600">
                  <FaMapMarkerAlt /> {order.deliveryAddress?.label || 'Customer Address'}
                </span>
              </div>
              <div className="relative mt-2 h-2 w-full overflow-hidden rounded-full bg-gray-200">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-spicy-600 to-flame-500 transition-all duration-700"
                  style={{ width: `${Math.min(100, Math.max(8, progress))}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Timeline History */}
      <div className="card p-5">
        <h4 className="text-sm font-bold text-gray-900">Order Activity Timeline</h4>
        <div className="mt-4 space-y-4 border-l-2 border-spicy-100 pl-4">
          {(order.timeline || []).map((entry, idx) => (
            <div key={idx} className="relative">
              <span className="absolute -left-[22px] top-1 h-3 w-3 rounded-full border-2 border-white bg-spicy-600 shadow" />
              <div className="flex flex-wrap items-center justify-between gap-1">
                <p className="text-sm font-bold text-gray-900">{entry.status}</p>
                <span className="text-[11px] font-medium text-gray-400">
                  {formatDateTime(entry.time)}
                </span>
              </div>
              <p className="text-xs text-gray-500">{entry.note}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

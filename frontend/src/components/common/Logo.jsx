import { Link } from 'react-router-dom';
import { FaFire } from 'react-icons/fa';

export default function Logo({ light = false, size = 'md' }) {
  const iconSize = size === 'sm' ? 'h-8 w-8 text-base' : size === 'lg' ? 'h-12 w-12 text-2xl' : 'h-10 w-10 text-xl';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <Link to="/" className="group inline-flex items-center gap-2.5 focus:outline-none">
      <div
        className={`flex ${iconSize} items-center justify-center rounded-xl bg-gradient-to-br from-spicy-600 to-flame-500 text-white shadow-md shadow-spicy-600/30 transition-transform duration-300 group-hover:scale-105`}
      >
        <FaFire />
      </div>
      <div className="flex flex-col leading-none">
        <span className={`${textSize} font-extrabold tracking-tight ${light ? 'text-white' : 'text-gray-900'}`}>
          SPICY <span className={light ? 'text-flame-400' : 'text-spicy-600'}>FOOD</span>
        </span>
        <span className={`mt-0.5 text-[9px] font-semibold uppercase tracking-[0.2em] ${light ? 'text-gray-300' : 'text-gray-500'}`}>
          Real Spice & Flavour
        </span>
      </div>
    </Link>
  );
}

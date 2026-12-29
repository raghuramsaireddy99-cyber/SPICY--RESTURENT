import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { FaFilter, FaSearch, FaTimes } from 'react-icons/fa';
import FoodCard from '../components/common/FoodCard';
import FoodDetailModal from '../components/common/FoodDetailModal';

const PAGE_SIZE = 8;

export default function MenuPage() {
  const { foods, categories } = useSelector((state) => state.restaurant);
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'All';

  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [search, setSearch] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [sortBy, setSortBy] = useState('popular');
  const [page, setPage] = useState(1);
  const [detailFood, setDetailFood] = useState(null);

  const filtered = useMemo(() => {
    let list = [...foods];
    if (selectedCategory !== 'All') {
      list = list.filter((f) => f.category === selectedCategory);
    }
    if (vegOnly) {
      list = list.filter((f) => f.isVeg);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          f.category.toLowerCase().includes(q) ||
          f.description.toLowerCase().includes(q)
      );
    }
    if (sortBy === 'price-low') list.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-high') list.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    else list.sort((a, b) => Number(b.isPopular) - Number(a.isPopular));
    return list;
  }, [foods, selectedCategory, vegOnly, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    setPage(1);
    if (cat === 'All') searchParams.delete('category');
    else searchParams.set('category', cat);
    setSearchParams(searchParams);
  };

  return (
    <div className="min-h-screen bg-gray-50/60 pb-20">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-spicy-700 via-spicy-600 to-flame-500 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Explore Our Menu</h1>
          <p className="mt-2 max-w-xl text-sm text-white/90">
            Freshly cooked authentic Indian, Biryani, Chinese, Fast Food, Beverages & Desserts delivered hot to your door.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        {/* Search & Filters */}
        <div className="card p-4 sm:p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search Chicken Biryani, Paneer, Pizza, Juices..."
                className="input-field pl-10 pr-9"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                >
                  <FaTimes />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-gray-700 hover:border-emerald-300">
                <input
                  type="checkbox"
                  checked={vegOnly}
                  onChange={(e) => {
                    setVegOnly(e.target.checked);
                    setPage(1);
                  }}
                  className="h-4 w-4 rounded accent-emerald-600"
                />
                Pure Veg Only
              </label>

              <div className="flex items-center gap-2">
                <FaFilter className="text-xs text-gray-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-xs font-semibold text-gray-700 outline-none focus:border-spicy-500"
                >
                  <option value="popular">Sort: Popular</option>
                  <option value="rating">Sort: Highest Rated</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Category Pills */}
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {['All', ...categories.map((c) => c.name)].map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  selectedCategory === cat
                    ? 'bg-spicy-600 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-700 hover:bg-spicy-50 hover:text-spicy-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Results Count */}
        <div className="mt-6 flex items-center justify-between text-sm text-gray-600">
          <p>
            Showing <span className="font-bold text-gray-900">{paginated.length}</span> of{' '}
            <span className="font-bold text-gray-900">{filtered.length}</span> dishes
          </p>
        </div>

        {/* Food Grid */}
        {paginated.length === 0 ? (
          <div className="card mt-6 py-16 text-center">
            <p className="text-lg font-bold text-gray-900">No dishes match your filter</p>
            <p className="mt-1 text-sm text-gray-500">Try clearing your search or selecting All categories.</p>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSearch('');
                setVegOnly(false);
              }}
              className="btn-secondary mt-5"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {paginated.map((food) => (
              <FoodCard key={food.id} food={food} onOpenDetail={setDetailFood} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="btn-outline !px-4 !py-2 disabled:opacity-40"
            >
              Prev
            </button>
            {Array.from({ length: totalPages }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => setPage(idx + 1)}
                className={`h-9 w-9 rounded-xl text-sm font-bold transition ${
                  page === idx + 1
                    ? 'bg-spicy-600 text-white shadow'
                    : 'bg-white text-gray-700 hover:bg-spicy-50'
                }`}
              >
                {idx + 1}
              </button>
            ))}
            <button
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="btn-outline !px-4 !py-2 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>

      <FoodDetailModal food={detailFood} onClose={() => setDetailFood(null)} />
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import PlaceCard from '../components/common/PlaceCard';
import EmptyState from '../components/common/EmptyState';
import { CATEGORIES } from '../data/mockData';
import { useAppStore } from '../context/AppStore';
import { cn } from '../utils/cn';

const CATEGORY_MAP = {
  restaurants: 'Restaurant', cafes: 'Café', hospitals: 'Hospital', parks: 'Park', temples: 'Temple',
  tourist: 'Tourist Place', hotels: 'Hotel', shopping: 'Shopping', petrol: 'Petrol Pump', atms: 'ATM',
};

export const Places = () => {
  const { places } = useAppStore();
  const [active, setActive] = useState('all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('rating');
  const [openOnly, setOpenOnly] = useState(false);

  const counts = useMemo(
    () => Object.fromEntries(Object.entries(CATEGORY_MAP).map(([id, label]) => [id, places.filter((p) => p.category === label).length])),
    [places]
  );

  const list = useMemo(() => {
    let l = places.filter((p) => (active === 'all' || p.category === CATEGORY_MAP[active]) && (!openOnly || p.isOpen));
    const q = query.trim().toLowerCase();
    if (q) l = l.filter((p) => `${p.name} ${p.location} ${p.category}`.toLowerCase().includes(q));
    const sorters = {
      rating: (a, b) => b.rating - a.rating,
      distance: (a, b) => a.distance - b.distance,
      reviews: (a, b) => b.reviewCount - a.reviewCount,
      price: (a, b) => a.priceValue - b.priceValue,
    };
    return [...l].sort(sorters[sortBy]);
  }, [places, active, query, sortBy, openOnly]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Places Directory</h1>
        <p className="text-sm text-slate-500">Browse every category — restaurants and cafés to hospitals and ATMs.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button onClick={() => setActive('all')} className={cn('px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors', active === 'all' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50')}>
          All <span className="opacity-70">({places.length})</span>
        </button>
        {CATEGORIES.map((c) => (
          <button key={c.id} onClick={() => setActive(c.id)} className={cn('px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors', active === c.id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50')}>
            {c.label} <span className="opacity-70">({counts[c.id] ?? 0})</span>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter by name or area…" className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" />
        </div>
        <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
          <input type="checkbox" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} className="accent-indigo-600" /> Open now
        </label>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="text-xs font-medium border border-slate-200 rounded-lg px-3 py-2.5 bg-white text-slate-700 outline-none" aria-label="Sort">
          <option value="rating">Top rated</option>
          <option value="distance">Nearest</option>
          <option value="reviews">Most reviewed</option>
          <option value="price">Lowest price</option>
        </select>
      </div>

      {list.length === 0 ? (
        <EmptyState title="Nothing here yet" description="No places match this category and filter." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {list.map((p) => <PlaceCard key={p.id} place={p} />)}
        </div>
      )}
    </div>
  );
};

export default Places;

import React from 'react';
import { Search, X, MapPin } from 'lucide-react';
import { cn } from '../../utils/cn';

export const MapSearch = ({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  activeCity,
  setActiveCity,
}) => {
  const cities = ['Hyderabad', 'Bengaluru', 'Mumbai', 'Delhi', 'Chennai'];

  const categories = [
    { label: 'All', value: 'All', icon: '📍' },
    { label: 'Cafés', value: 'Café', icon: '☕' },
    { label: 'Restaurants', value: 'Restaurant', icon: '🍴' },
    { label: 'Hotels', value: 'Hotel', icon: '🏨' },
    { label: 'Parks', value: 'Park', icon: '🌳' },
    { label: 'Attractions', value: 'Tourist Place', icon: '🏛' },
    { label: 'Shopping', value: 'Shopping', icon: '🛍' },
  ];

  return (
    <div className="space-y-3 w-full">
      {/* Top Search Input & City Selector */}
      <div className="flex flex-col sm:flex-row items-center gap-2">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search nearby places..."
            className="w-full bg-slate-900/90 border border-slate-800 rounded-2xl pl-10 pr-9 py-2.5 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 shadow-md backdrop-blur-md"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* City Selector */}
        <div className="relative shrink-0 w-full sm:w-auto">
          <select
            value={activeCity}
            onChange={(e) => setActiveCity(e.target.value)}
            className="w-full sm:w-auto bg-slate-900/90 border border-slate-800 rounded-2xl px-3.5 py-2.5 text-xs font-bold text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer shadow-md backdrop-blur-md appearance-none pr-8"
          >
            {cities.map((city) => (
              <option key={city} value={city} className="bg-slate-900 text-slate-200">
                📍 {city}, India
              </option>
            ))}
          </select>
          <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-indigo-400 pointer-events-none" />
        </div>
      </div>

      {/* Horizontal Category Scroll Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none snap-x">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.value;
          return (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all shrink-0 cursor-pointer snap-start',
                isSelected
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30 scale-105'
                  : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:bg-slate-800 hover:text-white'
              )}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MapSearch;

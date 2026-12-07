import React from 'react';
import {
  Coffee,
  Utensils,
  Bed,
  Trees,
  Landmark,
  ShoppingBag,
  HeartPulse,
  Fuel,
  CreditCard,
  MapPin
} from 'lucide-react';
import { cn } from '../../utils/cn';

export const MapMarker = ({ place, isSelected, onClick }) => {
  const iconMap = {
    'Café': Coffee,
    'Cafe': Coffee,
    'Restaurant': Utensils,
    'Hotel': Bed,
    'Park': Trees,
    'Tourist Place': Landmark,
    'Shopping': ShoppingBag,
    'Hospital': HeartPulse,
    'Petrol Pump': Fuel,
    'ATM': CreditCard,
  };

  const IconComponent = iconMap[place.category] || MapPin;

  // Percentage offset based on latitude/longitude or id for mock positioning
  const leftPercent = Math.min(88, Math.max(10, ((place.longitude - 78.3) / 0.2) * 100));
  const topPercent = Math.min(85, Math.max(15, (1 - (place.latitude - 17.35) / 0.15) * 100));

  return (
    <div
      style={{ left: `${leftPercent}%`, top: `${topPercent}%` }}
      className="absolute -translate-x-1/2 -translate-y-1/2 z-20 transition-all duration-300"
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onClick(place);
        }}
        aria-label={`View ${place.name}`}
        className={cn(
          'group relative flex items-center justify-center rounded-full p-2 transition-all cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-indigo-400',
          isSelected
            ? 'bg-indigo-600 text-white ring-4 ring-indigo-500/40 scale-125 z-30 shadow-lg shadow-indigo-600/50'
            : 'bg-slate-900/90 text-indigo-400 border border-slate-700 hover:bg-indigo-600 hover:text-white hover:scale-110 shadow-md'
        )}
      >
        <IconComponent className="w-4 h-4 shrink-0" />

        {/* Floating Tooltip Label on Hover/Select */}
        <span
          className={cn(
            'absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-lg text-[11px] font-bold shadow-md transition-all pointer-events-none',
            isSelected
              ? 'bg-indigo-600 text-white opacity-100 scale-100'
              : 'bg-slate-950/90 text-slate-200 border border-slate-700 opacity-0 group-hover:opacity-100 scale-95 group-hover:scale-100'
          )}
        >
          {place.name}
        </span>
      </button>
    </div>
  );
};

export default MapMarker;

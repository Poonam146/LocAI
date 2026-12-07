import React, { useState } from 'react';
import { Layers, ChevronDown, ChevronUp } from 'lucide-react';

export const MapLegend = () => {
  const [isOpen, setIsOpen] = useState(true);

  const legendItems = [
    { label: 'Café', icon: '☕' },
    { label: 'Restaurant', icon: '🍴' },
    { label: 'Hotel', icon: '🏨' },
    { label: 'Park', icon: '🌳' },
    { label: 'Selected', icon: '📍' },
    { label: 'Current Location', icon: '◎' },
  ];

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl shadow-lg backdrop-blur-md p-2.5 text-xs text-slate-300 z-30 max-w-[200px]">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between font-bold text-slate-100 px-1 py-0.5 cursor-pointer"
      >
        <span className="flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-indigo-400" />
          Map Legend
        </span>
        {isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
      </button>

      {isOpen && (
        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 pt-2 border-t border-slate-800/80 mt-1">
          {legendItems.map((item) => (
            <div key={item.label} className="flex items-center gap-1.5 text-[11px] text-slate-300">
              <span>{item.icon}</span>
              <span className="truncate">{item.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MapLegend;

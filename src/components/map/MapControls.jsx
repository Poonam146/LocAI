import React from 'react';
import { Plus, Minus, LocateFixed } from 'lucide-react';

export const MapControls = ({ onZoomIn, onZoomOut, onRecenter }) => {
  return (
    <div className="flex flex-col gap-1.5 z-30">
      <button
        onClick={onZoomIn}
        aria-label="Zoom in"
        className="w-10 h-10 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-200 hover:text-white hover:bg-slate-800 flex items-center justify-center shadow-lg backdrop-blur-md transition-all cursor-pointer"
      >
        <Plus className="w-5 h-5" />
      </button>

      <button
        onClick={onZoomOut}
        aria-label="Zoom out"
        className="w-10 h-10 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-200 hover:text-white hover:bg-slate-800 flex items-center justify-center shadow-lg backdrop-blur-md transition-all cursor-pointer"
      >
        <Minus className="w-5 h-5" />
      </button>

      <button
        onClick={onRecenter}
        aria-label="Use my current location"
        title="Use my location"
        className="w-10 h-10 rounded-xl bg-indigo-600/90 border border-indigo-500 text-white hover:bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/30 backdrop-blur-md transition-all cursor-pointer mt-1"
      >
        <LocateFixed className="w-5 h-5" />
      </button>
    </div>
  );
};

export default MapControls;

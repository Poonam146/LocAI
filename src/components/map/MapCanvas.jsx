import React from 'react';
import MapMarker from './MapMarker';
import { LocateFixed } from 'lucide-react';

export const MapCanvas = ({
  places = [],
  selectedPlace,
  onSelectPlace,
  zoomLevel = 1,
  activeCity = 'Hyderabad',
  isCurrentLocationCentered = false,
}) => {
  return (
    <div
      onClick={() => onSelectPlace(null)}
      className="relative w-full h-full min-h-[450px] bg-[#070b14] overflow-hidden rounded-3xl border border-slate-800 shadow-2xl select-none"
    >
      {/* Zoom scale transform wrapper */}
      <div
        className="w-full h-full relative transition-transform duration-300 ease-out origin-center"
        style={{ transform: `scale(${zoomLevel})` }}
      >
        {/* SVG ROAD NETWORK, WATER & PARK GEOMETRY */}
        <svg className="absolute inset-0 w-full h-full opacity-40" xmlns="http://www.w3.org/2000/svg">
          <defs>
            {/* Water Gradient */}
            <linearGradient id="waterGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0284c7" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#0369a1" stopOpacity="0.7" />
            </linearGradient>
            {/* Park Gradient */}
            <linearGradient id="parkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#059669" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#047857" stopOpacity="0.5" />
            </linearGradient>
          </defs>

          {/* Durgam Cheruvu Lake Area */}
          <path
            d="M 600,100 C 700,150 750,300 680,450 C 620,550 500,500 450,380 C 420,300 480,180 600,100 Z"
            fill="url(#waterGrad)"
            stroke="#38bdf8"
            strokeWidth="1.5"
          />

          {/* KBR National Park Green Area */}
          <path
            d="M 120,180 C 220,120 320,160 350,280 C 380,400 240,480 160,420 C 80,360 70,240 120,180 Z"
            fill="url(#parkGrad)"
            stroke="#34d399"
            strokeWidth="1.5"
          />

          {/* Major Express Highways */}
          <path d="M 0,250 Q 400,200 900,320" fill="none" stroke="#475569" strokeWidth="12" />
          <path d="M 0,250 Q 400,200 900,320" fill="none" stroke="#fbbf24" strokeWidth="2" strokeDasharray="16 8" />

          {/* Ring Road */}
          <circle cx="500" cy="350" r="280" fill="none" stroke="#334155" strokeWidth="10" />
          <circle cx="500" cy="350" r="280" fill="none" stroke="#6366f1" strokeWidth="2" strokeDasharray="12 6" />

          {/* Secondary Avenue Grid */}
          <line x1="200" y1="0" x2="200" y2="800" stroke="#1e293b" strokeWidth="6" />
          <line x1="450" y1="0" x2="450" y2="800" stroke="#1e293b" strokeWidth="6" />
          <line x1="700" y1="0" x2="700" y2="800" stroke="#1e293b" strokeWidth="6" />
          <line x1="0" y1="150" x2="1000" y2="150" stroke="#1e293b" strokeWidth="6" />
          <line x1="0" y1="450" x2="1000" y2="450" stroke="#1e293b" strokeWidth="6" />
          <line x1="0" y1="650" x2="1000" y2="650" stroke="#1e293b" strokeWidth="6" />

          {/* Diagonal Arterial Road */}
          <line x1="50" y1="700" x2="850" y2="50" stroke="#475569" strokeWidth="8" />
        </svg>

        {/* Map District Text Labels */}
        <div className="absolute top-[18%] left-[22%] text-[10px] font-extrabold tracking-widest uppercase text-emerald-400/60 pointer-events-none">
          KBR National Park Zone
        </div>
        <div className="absolute top-[32%] right-[22%] text-[10px] font-extrabold tracking-widest uppercase text-sky-400/60 pointer-events-none">
          Hitec City Lake Front
        </div>
        <div className="absolute bottom-[20%] left-[40%] text-[11px] font-black tracking-widest uppercase text-indigo-400/40 pointer-events-none">
          {activeCity} Outer Ring Expressway
        </div>

        {/* Current Location Animated Pulse Marker */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none">
          <div className="relative flex items-center justify-center">
            <span className="animate-ping absolute inline-flex h-10 w-10 rounded-full bg-indigo-500 opacity-75" />
            <div className="relative w-7 h-7 rounded-full bg-indigo-600 border-2 border-white flex items-center justify-center text-white shadow-xl">
              <LocateFixed className="w-3.5 h-3.5" />
            </div>
          </div>
          <span className="absolute top-full left-1/2 -translate-x-1/2 mt-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-950/90 text-indigo-200 border border-indigo-700 whitespace-nowrap shadow-md">
            You are here
          </span>
        </div>

        {/* Place Markers */}
        {places.map((place) => (
          <MapMarker
            key={place.id}
            place={place}
            isSelected={selectedPlace?.id === place.id}
            onClick={onSelectPlace}
          />
        ))}
      </div>
    </div>
  );
};

export default MapCanvas;

import React from 'react';
import { Star, MapPin, Clock } from 'lucide-react';
import Badge from '../ui/Badge';

export const PlaceHeader = ({ place }) => {
  if (!place) return null;

  return (
    <div className="space-y-2 border-b border-slate-800 pb-5 text-slate-100">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="indigo" size="sm">{place.category}</Badge>
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
          <Clock className="w-3 h-3 text-emerald-400" />
          {place.openStatus}
        </span>
        <span className="text-xs text-slate-400 font-semibold">{place.priceRange}</span>
      </div>

      <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
        {place.name}
      </h1>

      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-1">
        <div className="flex items-center gap-1 font-bold text-amber-300 bg-amber-950/60 px-2 py-0.5 rounded-md border border-amber-800/60">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span>{place.rating}</span>
          <span className="text-[11px] text-amber-400/80 font-normal">({place.reviewCount} reviews)</span>
        </div>

        <span className="flex items-center gap-1 font-medium text-slate-400">
          <MapPin className="w-3.5 h-3.5 text-indigo-400" />
          {place.location} • <span className="font-semibold text-slate-200">{place.distance} km away</span>
        </span>
      </div>
    </div>
  );
};

export default PlaceHeader;

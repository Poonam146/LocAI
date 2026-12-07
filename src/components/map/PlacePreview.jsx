import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, MapPin, Heart, Sparkles, X, ArrowRight } from 'lucide-react';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

export const PlacePreview = ({ place, onClose }) => {
  const [isSaved, setIsSaved] = useState(false);
  const navigate = useNavigate();

  if (!place) return null;

  return (
    <div className="bg-slate-900/95 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-md w-80 text-slate-100 animate-in fade-in slide-in-from-bottom-3 duration-200">
      {/* Image & Header */}
      <div className="relative aspect-16/9 w-full bg-slate-950 overflow-hidden">
        <img
          src={place.image}
          alt={place.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-black/30" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-slate-950/80 text-slate-300 hover:text-white transition-colors cursor-pointer"
          aria-label="Close preview"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Top Badge */}
        <div className="absolute top-2.5 left-2.5">
          <Badge variant="neutral" className="bg-slate-900/90 text-slate-200 font-semibold text-[11px] border-slate-700">
            {place.category}
          </Badge>
        </div>
      </div>

      {/* Details */}
      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-100 line-clamp-1">
              {place.name}
            </h3>
            <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3 text-indigo-400" />
              {place.location} • {place.distance} km
            </p>
          </div>

          <button
            onClick={() => setIsSaved(!isSaved)}
            className={`p-1.5 rounded-full transition-colors cursor-pointer ${
              isSaved ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-rose-400'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-white' : ''}`} />
          </button>
        </div>

        <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800/80">
          <div className="flex items-center gap-1 font-bold text-amber-300">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{place.rating}</span>
            <span className="text-[10px] text-slate-400 font-normal">({place.reviewCount})</span>
          </div>

          <span className="text-emerald-400 font-semibold">{place.openStatus}</span>
        </div>

        {place.aiTag && (
          <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-300 bg-indigo-500/15 border border-indigo-500/30 px-2 py-1 rounded-lg w-full">
            <Sparkles className="w-3 h-3 text-indigo-400 shrink-0" />
            <span className="truncate">{place.aiTag}</span>
          </div>
        )}

        <Button
          variant="primary"
          size="sm"
          onClick={() => navigate(`/places/${place.id}`)}
          rightIcon={ArrowRight}
          className="w-full text-xs font-semibold bg-indigo-600 hover:bg-indigo-500"
        >
          View Details
        </Button>
      </div>
    </div>
  );
};

export default PlacePreview;

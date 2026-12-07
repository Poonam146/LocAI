import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, MapPin, Heart, Sparkles, X, ArrowRight } from 'lucide-react';
import Button from '../ui/Button';

export const MobilePlaceSheet = ({ place, onClose }) => {
  const [isSaved, setIsSaved] = useState(false);
  const navigate = useNavigate();

  if (!place) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-slate-900 border-t border-slate-800 rounded-t-3xl p-4 shadow-2xl space-y-3 animate-in slide-in-from-bottom duration-250 text-slate-100 max-w-full">
      {/* Drag handle pill */}
      <div className="w-12 h-1 bg-slate-700 rounded-full mx-auto mb-1" />

      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <img
            src={place.image}
            alt={place.name}
            className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-800"
          />
          <div>
            <h3 className="text-sm font-bold text-slate-100 line-clamp-1">{place.name}</h3>
            <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-indigo-400" />
              {place.location} • {place.distance} km
            </p>
            <div className="flex items-center gap-2 mt-1 text-xs">
              <span className="font-bold text-amber-300 flex items-center gap-0.5">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                {place.rating}
              </span>
              <span className="text-slate-500">•</span>
              <span className="text-emerald-400 font-medium">{place.openStatus}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsSaved(!isSaved)}
            className={`p-2 rounded-full transition-colors cursor-pointer ${
              isSaved ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-400'
            }`}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-white' : ''}`} />
          </button>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {place.aiTag && (
        <div className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-300 bg-indigo-500/15 border border-indigo-500/30 px-3 py-1 rounded-xl w-full">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
          <span className="truncate">{place.aiTag}</span>
        </div>
      )}

      <Button
        variant="primary"
        size="md"
        onClick={() => navigate(`/places/${place.id}`)}
        rightIcon={ArrowRight}
        className="w-full font-bold bg-indigo-600 hover:bg-indigo-500"
      >
        View Details
      </Button>
    </div>
  );
};

export default MobilePlaceSheet;

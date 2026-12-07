import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, MapPin, Heart, Sparkles, ArrowRight } from 'lucide-react';
import { cn } from '../../utils/cn';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { useAppStore } from '../../context/AppStore';

export const PlaceCard = ({ place, className, reason }) => {
  const { isSaved: checkSaved, toggleSaved } = useAppStore();
  const navigate = useNavigate();

  if (!place) return null;
  const isSaved = checkSaved(place.id);

  const toggleSave = (e) => {
    e.stopPropagation();
    toggleSaved(place.id);
  };

  const handleNavigate = () => {
    navigate(`/places/${place.id}`);
  };

  return (
    <div
      onClick={handleNavigate}
      className={cn(
        'group bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xs hover-card-rise cursor-pointer flex flex-col justify-between transition-all duration-200 text-slate-100',
        className
      )}
    >
      {/* Image Container */}
      <div className="relative aspect-4/3 w-full bg-slate-950 overflow-hidden">
        <img
          src={place.image}
          alt={place.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-black/30" />

        {/* Top Badges Overlay */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
          <Badge variant="neutral" className="bg-slate-900/90 backdrop-blur-xs text-slate-200 font-semibold border-slate-700 shadow-xs">
            {place.category}
          </Badge>
          <button
            onClick={toggleSave}
            className={cn(
              'p-2 rounded-full backdrop-blur-md transition-colors outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer',
              isSaved
                ? 'bg-rose-600 text-white'
                : 'bg-slate-900/80 text-slate-300 hover:bg-slate-900 hover:text-rose-400 border border-slate-700/60'
            )}
            aria-label={isSaved ? 'Remove from saved' : 'Save place'}
          >
            <Heart className={cn('w-4 h-4', isSaved && 'fill-white')} />
          </button>
        </div>

        {/* Bottom Distance & Open Status Overlay */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white/90">
          <span className="flex items-center gap-1 font-medium bg-slate-950/80 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-slate-800">
            <MapPin className="w-3 h-3 text-indigo-400" />
            {place.location} • {place.distance} km
          </span>
          <span className="font-semibold px-2 py-0.5 rounded-md bg-emerald-600/90 backdrop-blur-xs text-white">
            {place.openStatus}
          </span>
        </div>
      </div>

      {/* Content Container */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
        <div>
          {/* Title & Rating */}
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-bold text-slate-100 group-hover:text-indigo-400 transition-colors line-clamp-1">
              {place.name}
            </h3>
            <div className="flex items-center gap-1 shrink-0 bg-amber-950/60 text-amber-300 px-2 py-0.5 rounded-md text-xs font-bold border border-amber-800/60">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{place.rating}</span>
              <span className="text-[10px] text-amber-400/80 font-normal">({place.reviewCount})</span>
            </div>
          </div>

          {reason && (
            <p className="mt-2 text-xs font-medium text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-lg px-2.5 py-1.5 flex gap-1.5">
              <Sparkles className="w-3.5 h-3.5 shrink-0 mt-px text-indigo-500" /> <span>{reason}</span>
            </p>
          )}

          {/* Description */}
          <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
            {place.description}
          </p>
        </div>

        {/* AI Tag & Footer Action */}
        <div className="pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2">
          {place.aiTag ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-300 bg-indigo-500/15 border border-indigo-500/30 px-2 py-1 rounded-lg">
              <Sparkles className="w-3 h-3 text-indigo-400" />
              <span className="truncate max-w-[150px]">{place.aiTag}</span>
            </span>
          ) : (
            <span className="text-xs text-slate-400 font-medium">{place.priceRange}</span>
          )}

          <Button
            variant="ghost"
            size="sm"
            className="text-xs text-indigo-400 font-semibold hover:bg-slate-800 hover:text-indigo-300 group-hover:translate-x-0.5 transition-transform"
            rightIcon={ArrowRight}
          >
            View Details
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PlaceCard;

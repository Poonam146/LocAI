import React from 'react';
import PlaceCard from '../common/PlaceCard';
import { MapPin } from 'lucide-react';

export const NearbyPlacesPanel = ({
  places = [],
  selectedPlace,
  onSelectPlace,
  activeCity,
}) => {
  return (
    <div className="w-full h-full flex flex-col space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 shrink-0">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-indigo-400" />
            Nearby Places
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {places.length} places found near {activeCity}
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-none">
        {places.length === 0 ? (
          <div className="text-center py-12 text-slate-500 space-y-2">
            <p className="text-sm font-medium">No places match current search/filters.</p>
          </div>
        ) : (
          places.map((place) => {
            const isSelected = selectedPlace?.id === place.id;
            return (
              <div
                key={place.id}
                onClick={() => onSelectPlace(place)}
                className={`transition-all rounded-2xl ${
                  isSelected ? 'ring-2 ring-indigo-500 scale-[0.99]' : ''
                }`}
              >
                <PlaceCard place={place} />
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default NearbyPlacesPanel;

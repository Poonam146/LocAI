import React, { useState, useMemo } from 'react';
import { PLACES } from '../data/places';
import MapCanvas from '../components/map/MapCanvas';
import MapSearch from '../components/map/MapSearch';
import MapControls from '../components/map/MapControls';
import MapLegend from '../components/map/MapLegend';
import PlacePreview from '../components/map/PlacePreview';
import MobilePlaceSheet from '../components/map/MobilePlaceSheet';
import NearbyPlacesPanel from '../components/map/NearbyPlacesPanel';
import Toast from '../components/ui/Toast';
import Button from '../components/ui/Button';
import { Map, List, RotateCcw, Sparkles } from 'lucide-react';

export const MapPage = () => {
  const [activeCity, setActiveCity] = useState('Hyderabad');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [viewMode, setViewMode] = useState('map'); // 'map' | 'list'
  const [zoomLevel, setZoomLevel] = useState(1);
  const [toastState, setToastState] = useState({ isVisible: false, message: '' });

  const showToast = (message) => {
    setToastState({ isVisible: true, message });
  };

  // Filter places based on active city, search text, and category
  const filteredPlaces = useMemo(() => {
    return PLACES.filter((place) => {
      // Category filter
      if (selectedCategory !== 'All' && place.category !== selectedCategory) {
        return false;
      }
      // Text search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matches =
          place.name.toLowerCase().includes(query) ||
          place.category.toLowerCase().includes(query) ||
          place.location.toLowerCase().includes(query) ||
          place.description.toLowerCase().includes(query) ||
          (place.aiTag && place.aiTag.toLowerCase().includes(query));
        if (!matches) return false;
      }
      return true;
    });
  }, [selectedCategory, searchQuery, activeCity]);

  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(1.6, prev + 0.15));
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => Math.max(0.8, prev - 0.15));
  };

  const handleRecenter = () => {
    setZoomLevel(1);
    setSelectedPlace(null);
    showToast('Showing your current location near Banjara Hills');
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
  };

  return (
    <div className="space-y-4 max-w-7xl mx-auto min-h-[calc(100vh-140px)] flex flex-col">
      <Toast
        isVisible={toastState.isVisible}
        message={toastState.message}
        onClose={() => setToastState((prev) => ({ ...prev, isVisible: false }))}
      />

      {/* Top Floating Search, City Selector & Mobile View Toggle Header */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3">
        <MapSearch
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          activeCity={activeCity}
          setActiveCity={setActiveCity}
        />

        {/* Mobile View Toggle [ Map ] [ List ] */}
        <div className="flex md:hidden items-center bg-slate-900 border border-slate-800 rounded-2xl p-1 shrink-0 self-end">
          <button
            onClick={() => setViewMode('map')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'map'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Map className="w-3.5 h-3.5" />
            <span>Map</span>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'list'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>List ({filteredPlaces.length})</span>
          </button>
        </div>
      </div>

      {/* Main Map Application Workspace */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch min-h-[520px]">
        {/* DESKTOP LEFT PANEL: Scrollable Place Cards List */}
        <div
          className={`md:col-span-4 h-full overflow-hidden ${
            viewMode === 'list' ? 'block' : 'hidden md:block'
          }`}
        >
          <NearbyPlacesPanel
            places={filteredPlaces}
            selectedPlace={selectedPlace}
            onSelectPlace={setSelectedPlace}
            activeCity={activeCity}
          />
        </div>

        {/* MAP VIEWPORT AREA */}
        <div
          className={`relative md:col-span-8 h-full min-h-[480px] flex flex-col ${
            viewMode === 'map' ? 'block' : 'hidden md:block'
          }`}
        >
          <MapCanvas
            places={filteredPlaces}
            selectedPlace={selectedPlace}
            onSelectPlace={setSelectedPlace}
            zoomLevel={zoomLevel}
            activeCity={activeCity}
          />

          {/* Floating Zoom & Location Controls (Top Right) */}
          <div className="absolute top-4 right-4 z-30">
            <MapControls
              onZoomIn={handleZoomIn}
              onZoomOut={handleZoomOut}
              onRecenter={handleRecenter}
            />
          </div>

          {/* Floating Legend (Bottom Left) */}
          <div className="absolute bottom-4 left-4 z-30 hidden sm:block">
            <MapLegend />
          </div>

          {/* Desktop Floating Place Preview Card (Bottom Center) */}
          {selectedPlace && (
            <div className="hidden md:block absolute bottom-6 right-6 z-40">
              <PlacePreview
                place={selectedPlace}
                onClose={() => setSelectedPlace(null)}
              />
            </div>
          )}

          {/* Empty State Overlay on Map */}
          {filteredPlaces.length === 0 && (
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center z-40 rounded-3xl space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400">
                <Sparkles className="w-6 h-6 text-indigo-400" />
              </div>
              <h3 className="text-base font-bold text-slate-100">No places found</h3>
              <p className="text-xs text-slate-400 max-w-xs">
                No places match your search query or selected category filter.
              </p>
              <Button
                variant="outline"
                size="sm"
                leftIcon={RotateCcw}
                onClick={handleClearFilters}
                className="text-xs font-semibold border-slate-700"
              >
                Clear Filters
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* MOBILE BOTTOM SHEET FOR SELECTED PLACE */}
      {selectedPlace && (
        <div className="block md:hidden">
          <MobilePlaceSheet
            place={selectedPlace}
            onClose={() => setSelectedPlace(null)}
          />
        </div>
      )}
    </div>
  );
};

export default MapPage;

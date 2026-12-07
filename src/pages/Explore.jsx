<<<<<<< HEAD
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Filter,
  SlidersHorizontal,
  MapPin,
  Sparkles,
  Grid,
  Map as MapIcon,
  RotateCcw
} from 'lucide-react';
import SearchBar from '../components/explore/SearchBar';
import FilterSidebar from '../components/explore/FilterSidebar';
import PlaceCard from '../components/common/PlaceCard';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { PLACES } from '../data/places';

export const Explore = () => {
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSort, setSelectedSort] = useState('recommended');
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'map'
  const [visibleCount, setVisibleCount] = useState(10);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const [filters, setFilters] = useState({
    categories: [],
    minRating: null,
    prices: [],
    maxDistance: null,
    openOnly: false,
    aiTags: [],
  });

  // Client-side filtering logic
  const filteredPlaces = useMemo(() => {
    return PLACES.filter((place) => {
      // 1. Text Search match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          place.name.toLowerCase().includes(q) ||
          place.category.toLowerCase().includes(q) ||
          place.location.toLowerCase().includes(q) ||
          place.description.toLowerCase().includes(q) ||
          (place.aiTag && place.aiTag.toLowerCase().includes(q));
        if (!matches) return false;
      }

      // 2. Category Checkboxes
      if (filters.categories && filters.categories.length > 0) {
        if (!filters.categories.includes(place.category)) return false;
      }

      // 3. Min Rating
      if (filters.minRating && place.rating < filters.minRating) return false;

      // 4. Price Range
      if (filters.prices && filters.prices.length > 0) {
        if (!filters.prices.includes(place.priceRange)) return false;
      }

      // 5. Max Distance
      if (filters.maxDistance && place.distance > filters.maxDistance) return false;

      // 6. Open Now Only
      if (filters.openOnly && !place.isOpen) return false;

      // 7. AI Tags
      if (filters.aiTags && filters.aiTags.length > 0) {
        if (!place.aiTag || !filters.aiTags.includes(place.aiTag)) return false;
      }

      return true;
    }).sort((a, b) => {
      if (selectedSort === 'rating') return b.rating - a.rating;
      if (selectedSort === 'distance') return a.distance - b.distance;
      if (selectedSort === 'reviews') return b.reviewCount - a.reviewCount;
      if (selectedSort === 'price') return a.priceValue - b.priceValue;
      return b.recommendedScore - a.recommendedScore; // 'recommended'
    });
  }, [searchQuery, filters, selectedSort]);

  const handleClearAllFilters = () => {
    setFilters({
      categories: [],
      minRating: null,
      prices: [],
      maxDistance: null,
      openOnly: false,
      aiTags: [],
    });
    setSearchQuery('');
  };

  const displayedPlaces = filteredPlaces.slice(0, visibleCount);
  const hasMore = visibleCount < filteredPlaces.length;

  return (
    <div className="space-y-6 text-slate-100 pb-12">
      {/* 1. Header & Search Bar */}
      <div className="text-center max-w-3xl mx-auto space-y-4 pt-2">
        <Badge variant="indigo" size="sm" className="bg-indigo-500/20 text-indigo-300 border-indigo-500/30">
          ✨ LocAI Explore Engine
        </Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Explore Nearby Places
        </h1>
        <p className="text-sm text-slate-400">
          Find cafes, restaurants, tourist spots, and parks around Hyderabad with AI guidance.
        </p>

        <SearchBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onSearchSubmit={(text) => setSearchQuery(text)}
        />
      </div>

      {/* 2. Results Count Summary & Controls Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4 pt-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-slate-100">
            {filteredPlaces.length} places found
          </span>
          <span className="text-xs text-slate-500">• Near Hyderabad</span>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          {/* Mobile Filter Button */}
          <Button
            variant="outline"
            size="sm"
            leftIcon={SlidersHorizontal}
            onClick={() => setIsMobileFilterOpen(true)}
            className="md:hidden text-slate-300 border-slate-700"
          >
            Filters
          </Button>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300">
            <span className="text-slate-500 hidden sm:inline">Sort:</span>
            <select
              value={selectedSort}
              onChange={(e) => setSelectedSort(e.target.value)}
              className="bg-transparent text-slate-100 font-semibold focus:outline-none cursor-pointer"
            >
              <option value="recommended" className="bg-slate-900 text-slate-100">Recommended</option>
              <option value="rating" className="bg-slate-900 text-slate-100">Highest Rated</option>
              <option value="distance" className="bg-slate-900 text-slate-100">Nearest</option>
              <option value="reviews" className="bg-slate-900 text-slate-100">Most Reviewed</option>
              <option value="price" className="bg-slate-900 text-slate-100">Lowest Price</option>
            </select>
          </div>

          {/* List vs Radar Map Navigation Toggle */}
          <Button
            variant="secondary"
            size="sm"
            leftIcon={MapIcon}
            onClick={() => navigate('/map')}
            className="text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
          >
            Radar Map
          </Button>
        </div>
      </div>

      {/* 3. Main Explore Layout (Desktop Sidebar + Grid Results) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Desktop Filter Sidebar */}
        <div className="hidden md:block md:col-span-4 lg:col-span-3 sticky top-20">
          <FilterSidebar
            filters={filters}
            setFilters={setFilters}
            onApply={() => {}}
            onClear={handleClearAllFilters}
          />
        </div>

        {/* Results Grid / Empty State */}
        <div className="md:col-span-8 lg:col-span-9 space-y-6">
          {filteredPlaces.length === 0 ? (
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-12 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center mx-auto text-slate-400">
                <Sparkles className="w-6 h-6 text-indigo-400" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-100">No places found</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Try changing your search query or adjusting your category/rating filters.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                leftIcon={RotateCcw}
                onClick={handleClearAllFilters}
                className="text-xs font-semibold border-slate-700 text-slate-300"
              >
                Clear All Filters
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayedPlaces.map((place) => (
                  <PlaceCard key={place.id} place={place} />
                ))}
              </div>

              {/* Load More Pagination */}
              {hasMore && (
                <div className="text-center pt-4">
                  <Button
                    variant="outline"
                    size="md"
                    onClick={() => setVisibleCount((prev) => prev + 6)}
                    className="text-xs font-semibold border-slate-700 text-slate-300 hover:bg-slate-800"
                  >
                    Load More Places ({filteredPlaces.length - visibleCount} remaining)
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer Modal */}
      <Modal
        isOpen={isMobileFilterOpen}
        onClose={() => setIsMobileFilterOpen(false)}
        title="Filter Places"
      >
        <FilterSidebar
          filters={filters}
          setFilters={setFilters}
          onApply={() => setIsMobileFilterOpen(false)}
          onClear={handleClearAllFilters}
          className="border-0 p-0 bg-transparent shadow-none"
        />
      </Modal>
=======
import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Sparkles, SlidersHorizontal, X, Search as SearchIcon } from 'lucide-react';
import SearchBar from '../components/explore/SearchBar';
import FilterSidebar from '../components/explore/FilterSidebar';
import PlaceCard from '../components/common/PlaceCard';
import EmptyState from '../components/common/EmptyState';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { useAppStore } from '../context/AppStore';
import { searchPlaces, describeIntent } from '../utils/aiEngine';
import { api } from '../api/client';

const EMPTY_FILTERS = { categories: [], prices: [], aiTags: [], minRating: null, maxDistance: null, openOnly: false };

export const Explore = () => {
  const { places } = useAppStore();
  const [params, setParams] = useSearchParams();
  const initialQ = params.get('q') || '';
  const [searchQuery, setSearchQuery] = useState(initialQ);
  const [submittedQuery, setSubmittedQuery] = useState(initialQ);
  const [draft, setDraft] = useState(EMPTY_FILTERS);
  const [applied, setApplied] = useState(EMPTY_FILTERS);
  const [sortBy, setSortBy] = useState('relevance');
  const [showFilters, setShowFilters] = useState(false);

  const handleSubmit = (q) => {
    const value = (q ?? searchQuery).trim();
    setSubmittedQuery(value);
    setParams(value ? { q: value } : {});
  };

  // Natural-language search runs on the server (and is logged there for admin analytics).
  // If the API is unreachable we fall back to the same engine running in the browser.
  const [search, setSearch] = useState({ intent: {}, interpreted: [], results: places, source: 'local' });
  useEffect(() => {
    if (!submittedQuery) return undefined;
    let cancelled = false;
    api.post('/ai/search', { q: submittedQuery })
      .then((d) => { if (!cancelled) setSearch({ intent: d.intent, interpreted: d.interpreted || [], results: d.places, source: d.source || 'local' }); })
      .catch(() => {
        if (cancelled) return;
        const local = searchPlaces(places, submittedQuery);
        setSearch({ intent: local.intent, interpreted: describeIntent(local.intent), results: local.results, source: 'local' });
      });
    return () => { cancelled = true; };
  }, [submittedQuery, places]);
  const { interpreted, results, source } = submittedQuery ? search : { interpreted: [], results: places, source: 'local' };

  const filtered = useMemo(() => {
    let list = results.filter((p) => {
      if (applied.categories.length && !applied.categories.includes(p.category)) return false;
      if (applied.prices.length && !applied.prices.includes(p.priceRange)) return false;
      if (applied.aiTags.length && !applied.aiTags.includes(p.aiTag)) return false;
      if (applied.minRating && p.rating < applied.minRating) return false;
      if (applied.maxDistance && p.distance > applied.maxDistance) return false;
      if (applied.openOnly && !p.isOpen) return false;
      return true;
    });
    if (sortBy === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
    if (sortBy === 'distance') list = [...list].sort((a, b) => a.distance - b.distance);
    if (sortBy === 'price') list = [...list].sort((a, b) => a.priceValue - b.priceValue);
    return list;
  }, [results, applied, sortBy]);

  const activeFilterCount =
    applied.categories.length + applied.prices.length + applied.aiTags.length +
    (applied.minRating ? 1 : 0) + (applied.maxDistance ? 1 : 0) + (applied.openOnly ? 1 : 0);

  const clearFilters = () => {
    setDraft(EMPTY_FILTERS);
    setApplied(EMPTY_FILTERS);
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Explore Nearby</h1>
        <p className="text-sm text-slate-500">Describe what you want in plain English — LocAI figures out the rest.</p>
      </div>

      <SearchBar searchQuery={searchQuery} setSearchQuery={setSearchQuery} onSearchSubmit={handleSubmit} />

      {submittedQuery && (
        <div className="max-w-4xl mx-auto flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-indigo-700">
            <Sparkles className="w-3.5 h-3.5" /> LocAI understood:
          </span>
          {source === 'gemini' && <Badge variant="info" size="sm">Gemini</Badge>}
          {interpreted.length ? (
            interpreted.map((t) => <Badge key={t} variant="indigo" size="sm">{t}</Badge>)
          ) : (
            <Badge variant="neutral" size="sm">keyword match: “{submittedQuery}”</Badge>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className={`lg:col-span-3 ${showFilters ? 'block' : 'hidden'} lg:block`}>
          <FilterSidebar
            filters={draft}
            setFilters={setDraft}
            onApply={() => { setApplied(draft); setShowFilters(false); }}
            onClear={clearFilters}
          />
        </aside>

        <section className="lg:col-span-9 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600">
              <span className="font-bold text-slate-900">{filtered.length}</span> places
              {activeFilterCount > 0 && <span className="text-slate-400"> · {activeFilterCount} filter{activeFilterCount > 1 ? 's' : ''}</span>}
            </p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="lg:hidden" leftIcon={SlidersHorizontal} onClick={() => setShowFilters((v) => !v)}>
                Filters
              </Button>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="text-xs font-medium border border-slate-200 rounded-lg px-3 py-2 bg-white text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20"
                aria-label="Sort places"
              >
                <option value="relevance">Best match</option>
                <option value="rating">Top rated</option>
                <option value="distance">Nearest</option>
                <option value="price">Lowest price</option>
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={SearchIcon}
              title="No places match"
              description="Try a broader search or clear some filters."
              action={<Button variant="outline" size="sm" leftIcon={X} onClick={() => { clearFilters(); setSearchQuery(''); handleSubmit(''); }}>Reset everything</Button>}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map((p) => <PlaceCard key={p.id} place={p} reason={p.aiReason} />)}
            </div>
          )}
        </section>
      </div>
>>>>>>> 4f302b9a59bd8d987badac1eeb3cb9650787f46e
    </div>
  );
};

export default Explore;

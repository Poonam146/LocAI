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
    </div>
  );
};

export default Explore;

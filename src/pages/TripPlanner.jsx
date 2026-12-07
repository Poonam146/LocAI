<<<<<<< HEAD
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Calendar,
  MapPin,
  Wallet,
  Clock,
  Star,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  BookmarkCheck,
  ExternalLink,
  FolderOpen,
} from 'lucide-react';
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Toast from '../components/ui/Toast';
import { LOCATIONS } from '../data/dashboard';
import { PLACES } from '../data/places';
import {
  INTEREST_OPTIONS,
  BUDGET_OPTIONS,
  estimateStopCost,
  generateItinerary,
} from '../utils/tripPlannerEngine';

const SAVED_TRIPS_KEY = 'locai_saved_trips';

export const TripPlanner = () => {
  const navigate = useNavigate();

  // Builder configuration
  const [city, setCity] = useState(LOCATIONS[0]);
  const [days, setDays] = useState(2);
  const [budget, setBudget] = useState('moderate');
  const [interests, setInterests] = useState(['Café', 'Tourist Place', 'Restaurant']);

  // Active itinerary & day selection
  const [itinerary, setItinerary] = useState(() =>
    generateItinerary({
      city: LOCATIONS[0],
      days: 2,
      budget: 'moderate',
      interests: ['Café', 'Tourist Place', 'Restaurant'],
    })
  );
  const [activeDay, setActiveDay] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedPlaceToAdd, setSelectedPlaceToAdd] = useState(String(PLACES[0].id));

  // Saved trips
  const [savedTrips, setSavedTrips] = useState(() => {
    try {
      const raw = localStorage.getItem(SAVED_TRIPS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore malformed storage
    }
    return [];
  });

  const [toast, setToast] = useState({ isVisible: false, message: '', type: 'info' });
  const showToast = (message, type = 'info') => {
    setToast({ isVisible: true, message, type });
  };

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_TRIPS_KEY, JSON.stringify(savedTrips));
    } catch {
      // Ignore storage errors
    }
  }, [savedTrips]);

  const toggleInterest = (id) => {
    setInterests((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const next = generateItinerary({ city, days, budget, interests });
      setItinerary(next);
      setActiveDay(1);
      setIsGenerating(false);
      showToast(`Generated ${days}-day itinerary for ${city.split(',')[0]}!`, 'success');
    }, 350);
  };

  const currentDayPlan = useMemo(
    () => itinerary.dayPlans.find((d) => d.day === activeDay) || itinerary.dayPlans[0],
    [itinerary, activeDay]
  );

  const totalTripStats = useMemo(() => {
    let stopsCount = 0;
    let estimatedCost = 0;
    itinerary.dayPlans.forEach((d) => {
      d.stops.forEach((s) => {
        stopsCount += 1;
        estimatedCost += estimateStopCost(s.place.priceValue);
      });
    });
    return { stopsCount, estimatedCost };
  }, [itinerary]);

  const moveStop = (dayNumber, index, direction) => {
    setItinerary((prev) => ({
      ...prev,
      dayPlans: prev.dayPlans.map((d) => {
        if (d.day !== dayNumber) return d;
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= d.stops.length) return d;
        const updated = [...d.stops];
        const [moved] = updated.splice(index, 1);
        updated.splice(targetIndex, 0, moved);
        return { ...d, stops: updated };
      }),
    }));
  };

  const removeStop = (dayNumber, stopId) => {
    setItinerary((prev) => ({
      ...prev,
      dayPlans: prev.dayPlans.map((d) => {
        if (d.day !== dayNumber) return d;
        return { ...d, stops: d.stops.filter((s) => s.stopId !== stopId) };
      }),
    }));
    showToast('Stop removed from itinerary.', 'info');
  };

  const handleAddStop = () => {
    const placeObj = PLACES.find((p) => String(p.id) === String(selectedPlaceToAdd));
    if (!placeObj) return;

    const newStop = {
      stopId: `custom-${activeDay}-${placeObj.id}-${Date.now()}`,
      timeSlot: 'Custom Stop',
      time: placeObj.idealTime || 'Flexible',
      place: placeObj,
      notes: placeObj.bestFor || placeObj.category,
    };

    setItinerary((prev) => ({
      ...prev,
      dayPlans: prev.dayPlans.map((d) =>
        d.day === activeDay ? { ...d, stops: [...d.stops, newStop] } : d
      ),
    }));
    showToast(`Added ${placeObj.name} to Day ${activeDay}!`, 'success');
  };

  const handleSaveTrip = () => {
    const tripToSave = {
      ...itinerary,
      id: itinerary.id || `trip-${Date.now()}`,
      savedAt: new Date().toISOString(),
    };
    setSavedTrips((prev) => {
      const exists = prev.some((t) => t.id === tripToSave.id);
      if (exists) {
        return prev.map((t) => (t.id === tripToSave.id ? tripToSave : t));
      }
      return [tripToSave, ...prev];
    });
    showToast(`Saved "${tripToSave.name}"!`, 'success');
  };

  const handleLoadTrip = (trip) => {
    setItinerary(trip);
    setCity(trip.city);
    setDays(trip.days);
    setBudget(trip.budget);
    setInterests(trip.interests || []);
    setActiveDay(1);
    showToast(`Loaded "${trip.name}"`, 'info');
  };

  const handleDeleteSavedTrip = (tripId) => {
    setSavedTrips((prev) => prev.filter((t) => t.id !== tripId));
    showToast('Saved trip deleted.', 'info');
  };

  return (
    <div className="space-y-6">
      <Toast
        isVisible={toast.isVisible}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast((prev) => ({ ...prev, isVisible: false }))}
      />

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/25">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-white tracking-tight">AI Trip Planner</h1>
              <Badge variant="indigo" size="sm">Smart Itinerary</Badge>
            </div>
            <p className="text-sm text-slate-400">
              Generate, customize, and save multi-day local itineraries based on your budget and vibe.
            </p>
          </div>
        </div>

        <Button
          variant="primary"
          size="md"
          leftIcon={BookmarkCheck}
          onClick={handleSaveTrip}
        >
          Save Trip
        </Button>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Trip Config + Saved Trips */}
        <div className="lg:col-span-4 space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Customize Your Trip</CardTitle>
              <CardDescription>Pick your city, duration, budget, and interests.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Destination */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                  Destination
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                >
                  {LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              {/* Duration */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                  Duration (Days)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[1, 2, 3].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDays(d)}
                      className={`py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        days === d
                          ? 'bg-indigo-600 text-white border-indigo-500'
                          : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {d} {d === 1 ? 'Day' : 'Days'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Budget */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Wallet className="w-3.5 h-3.5 text-indigo-400" />
                  Budget
                </label>
                <div className="space-y-1.5">
                  {BUDGET_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setBudget(opt.id)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        budget === opt.id
                          ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/50'
                          : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Interests */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Interests
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {INTEREST_OPTIONS.map((opt) => {
                    const active = interests.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => toggleInterest(opt.id)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-indigo-600 text-white border-indigo-500'
                            : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <Button
                variant="primary"
                size="lg"
                isLoading={isGenerating}
                leftIcon={!isGenerating ? Sparkles : undefined}
                onClick={handleGenerate}
                className="w-full"
              >
                {isGenerating ? 'Generating...' : 'Generate AI Itinerary'}
              </Button>
            </CardContent>
          </Card>

          {/* Saved Trips */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FolderOpen className="w-4 h-4 text-indigo-400" />
                Saved Trips ({savedTrips.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {savedTrips.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No saved trips yet. Click "Save Trip" to store your itinerary.
                </p>
              ) : (
                savedTrips.map((trip) => (
                  <div
                    key={trip.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800"
                  >
                    <button
                      type="button"
                      onClick={() => handleLoadTrip(trip)}
                      className="text-left min-w-0 flex-1 cursor-pointer group"
                    >
                      <p className="text-xs font-bold text-slate-100 truncate group-hover:text-indigo-300">
                        {trip.name}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {trip.days} {trip.days === 1 ? 'Day' : 'Days'} • {trip.city}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSavedTrip(trip.id)}
                      aria-label="Delete saved trip"
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* RIGHT: Itinerary Timeline */}
        <div className="lg:col-span-8 space-y-5">
          {/* Summary Bar */}
          <Card>
            <CardContent className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-white">{itinerary.name}</h2>
                <p className="text-xs text-slate-400">
                  {itinerary.city} • {totalTripStats.stopsCount} stops planned
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                  <span className="text-slate-400">Est. Budget: </span>
                  <span className="font-bold text-emerald-400">
                    ₹{totalTripStats.estimatedCost.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Day Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {itinerary.dayPlans.map((d) => (
              <button
                key={d.day}
                type="button"
                onClick={() => setActiveDay(d.day)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors shrink-0 cursor-pointer ${
                  activeDay === d.day
                    ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/20'
                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                }`}
              >
                Day {d.day}: {d.title} ({d.stops.length})
              </button>
            ))}
          </div>

          {/* Stops List for Active Day */}
          <Card>
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
              <div>
                <CardTitle>
                  Day {currentDayPlan.day} — {currentDayPlan.title}
                </CardTitle>
                <CardDescription>
                  Reorder, remove, or add new stops to personalize your day.
                </CardDescription>
              </div>

              {/* Quick Add Stop */}
              <div className="flex items-center gap-2">
                <select
                  value={selectedPlaceToAdd}
                  onChange={(e) => setSelectedPlaceToAdd(e.target.value)}
                  aria-label="Select place to add"
                  className="bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-slate-200 focus:outline-none"
                >
                  {PLACES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <Button variant="secondary" size="sm" leftIcon={Plus} onClick={handleAddStop}>
                  Add
                </Button>
              </div>
            </CardHeader>

            <CardContent className="p-4 sm:p-6 space-y-4">
              {currentDayPlan.stops.length === 0 ? (
                <div className="text-center py-10 text-sm text-slate-400">
                  No stops for Day {currentDayPlan.day}. Use the "Add" button above to add a place!
                </div>
              ) : (
                currentDayPlan.stops.map((stop, idx) => (
                  <div
                    key={stop.stopId}
                    className="flex flex-col sm:flex-row sm:items-center gap-4 p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-slate-700 transition-colors"
                  >
                    {/* Thumbnail */}
                    <img
                      src={stop.place.image}
                      alt={stop.place.name}
                      className="w-full sm:w-24 h-32 sm:h-20 rounded-xl object-cover shrink-0 bg-slate-800"
                    />

                    {/* Info */}
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300 font-semibold">
                          <Clock className="w-3 h-3" />
                          {stop.timeSlot} • {stop.time}
                        </span>
                        <Badge variant="default" size="sm">
                          {stop.place.category}
                        </Badge>
                      </div>

                      <h3 className="text-sm font-bold text-white truncate">
                        {stop.place.name}
                      </h3>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-1 text-amber-400 font-semibold">
                          <Star className="w-3.5 h-3.5 fill-amber-400" />
                          {stop.place.rating}
                        </span>
                        <span>{stop.place.location}</span>
                        <span className="text-emerald-400 font-medium">{stop.place.budget}</span>
                      </div>

                      <p className="text-xs text-slate-400 truncate">
                        Tip: {stop.notes}
                      </p>
                    </div>

                    {/* Controls */}
                    <div className="flex sm:flex-col items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => navigate(`/places/${stop.place.id}`)}
                        title="View place details"
                        className="p-2 rounded-lg bg-slate-900 hover:bg-indigo-600/20 text-slate-300 hover:text-indigo-300 border border-slate-800 transition-colors cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveStop(currentDayPlan.day, idx, -1)}
                        disabled={idx === 0}
                        title="Move up"
                        className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 disabled:opacity-30 transition-colors cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveStop(currentDayPlan.day, idx, 1)}
                        disabled={idx === currentDayPlan.stops.length - 1}
                        title="Move down"
                        className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 disabled:opacity-30 transition-colors cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeStop(currentDayPlan.day, stop.stopId)}
                        title="Remove stop"
                        className="p-2 rounded-lg bg-slate-900 hover:bg-rose-500/15 text-slate-400 hover:text-rose-400 border border-slate-800 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
=======
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Wallet, CalendarDays, Users, Clock, Navigation, Save, Trash2, Bus, RotateCcw } from 'lucide-react';
import Card, { CardContent } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Toast from '../components/ui/Toast';
import EmptyState from '../components/common/EmptyState';
import { useAppStore } from '../context/AppStore';
import { generateItinerary, INTEREST_CATEGORIES } from '../utils/aiEngine';
import { api } from '../api/client';
import { cn } from '../utils/cn';

const money = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;

export const TripPlanner = () => {
  const { places, prefs, trips, saveTrip, deleteTrip } = useAppStore();
  const [budget, setBudget] = useState(prefs.budget || 1500);
  const [days, setDays] = useState(1);
  const [people, setPeople] = useState(1);
  const [interests, setInterests] = useState(prefs.interests || []);
  const [plan, setPlan] = useState(null);
  const [activeDay, setActiveDay] = useState(0);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ isVisible: false, message: '', type: 'info' });

  const notify = (message, type = 'success') => setToast({ isVisible: true, message, type });
  const toggleInterest = (i) => setInterests((cur) => (cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i]));

  const handleGenerate = (e) => {
    e.preventDefault();
    setLoading(true);
    const input = { budget: Number(budget) || 0, days, people, interests };
    api.post('/trips/generate', input)
      .then((d) => d.plan)
      .catch((err) => {
        // Validation errors should be shown; if the server is just unreachable, plan locally.
        if (err.status && err.status < 500) throw err;
        return generateItinerary({ places, ...input });
      })
      .then((result) => { setPlan(result); setActiveDay(0); })
      .catch((err) => notify(err.message || 'Could not generate a plan', 'error'))
      .finally(() => setLoading(false));
  };

  const handleSave = async () => {
    try {
      await saveTrip({ title: `${days}-day Hyderabad trip · ${money(plan.budget)}`, plan });
      notify('Trip saved to your profile');
    } catch (err) {
      notify(err.message || 'Could not save trip', 'error');
    }
  };

  const day = plan?.days[activeDay];

  return (
    <div className="space-y-8">
      <Toast isVisible={toast.isVisible} message={toast.message} type={toast.type} onClose={() => setToast((t) => ({ ...t, isVisible: false }))} />
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2"><Sparkles className="w-6 h-6 text-indigo-600" /> AI Trip Planner</h1>
        <p className="text-sm text-slate-500">Tell LocAI your budget and interests — get a timed, costed itinerary with travel estimates.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <Card className="lg:col-span-4">
          <CardContent className="pt-5">
            <form onSubmit={handleGenerate} className="space-y-5">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2"><Wallet className="w-3.5 h-3.5" /> Total budget</label>
                <input type="number" min="200" step="100" value={budget} onChange={(e) => setBudget(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" />
                <input type="range" min="500" max="10000" step="250" value={budget} onChange={(e) => setBudget(e.target.value)} className="w-full mt-2 accent-indigo-600" aria-label="Budget slider" />
                <p className="text-xs text-slate-500 mt-1">{money(budget)} · about {money(budget / days / people)} per person per day</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2"><CalendarDays className="w-3.5 h-3.5" /> Days</label>
                  <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm bg-white">
                    {[1, 2, 3].map((d) => <option key={d} value={d}>{d} day{d > 1 ? 's' : ''}</option>)}
                  </select>
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2"><Users className="w-3.5 h-3.5" /> People</label>
                  <select value={people} onChange={(e) => setPeople(Number(e.target.value))} className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm bg-white">
                    {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">Interests</p>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(INTEREST_CATEGORIES).map((i) => (
                    <button type="button" key={i} onClick={() => toggleInterest(i)} className={cn('px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors', interests.includes(i) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50')}>{i}</button>
                  ))}
                </div>
              </div>

              <Button type="submit" isLoading={loading} leftIcon={Sparkles} className="w-full">{plan ? 'Regenerate plan' : 'Generate itinerary'}</Button>
              <p className="text-[11px] text-slate-400">Costs are typical per-person spends plus ~₹14/km local transport. Sample data covers Hyderabad.</p>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-8 space-y-4">
          {!plan ? (
            <EmptyState icon={Sparkles} title="Your itinerary appears here" description="Set a budget and interests, then generate a plan." />
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-2">
                  {plan.days.map((d, i) => (
                    <button key={d.day} onClick={() => setActiveDay(i)} className={cn('px-4 py-2 rounded-lg text-xs font-semibold border', i === activeDay ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200')}>Day {d.day}</button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  {plan.source === 'gemini' && <Badge variant="info" icon={Sparkles}>Planned by Gemini</Badge>}
                  <Badge variant={plan.total <= plan.budget ? 'success' : 'warning'}>Total {money(plan.total)} of {money(plan.budget)}</Badge>
                  <Button size="sm" variant="outline" leftIcon={Save} onClick={handleSave}>Save trip</Button>
                </div>
              </div>

              {day.stops.length === 0 ? (
                <EmptyState icon={Wallet} title="Budget too low for this day" description="Increase the budget or reduce the number of people." />
              ) : (
                <ol className="relative border-l-2 border-indigo-100 ml-3 space-y-5">
                  {day.stops.map((s) => (
                    <li key={s.place.id} className="ml-6 relative">
                      <span className="absolute -left-[34px] top-3 w-4 h-4 rounded-full bg-indigo-600 ring-4 ring-white" />
                      {s.travelKm > 0 && (
                        <p className="text-[11px] text-slate-400 flex items-center gap-1 mb-1"><Bus className="w-3 h-3" /> {s.travelKm} km · ~{s.travelMin} min · {money(s.transport)}</p>
                      )}
                      <Link to={`/places/${s.place.id}`} className="flex gap-4 bg-white border border-slate-200/80 rounded-xl p-3 hover-card-rise">
                        <img src={s.place.image} alt="" className="w-24 h-20 object-cover rounded-lg shrink-0" loading="lazy" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600"><Clock className="w-3.5 h-3.5" /> {s.time} · {s.label}</div>
                          <h3 className="font-bold text-slate-900 truncate">{s.place.name}</h3>
                          <p className="text-xs text-slate-500 truncate">{s.place.category} · {s.place.location} · {s.place.rating}★</p>
                          {s.note && <p className="text-xs text-indigo-700 mt-0.5 truncate">💡 {s.note}</p>}
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-bold text-slate-900">{money(s.cost)}</p>
                          <p className="text-[11px] text-slate-400">est. spend</p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ol>
              )}
              {day.stops.length > 0 && <p className="text-sm text-slate-600 flex items-center gap-2"><Navigation className="w-4 h-4 text-indigo-600" /> Day total <span className="font-bold">{money(day.total)}</span></p>}
            </>
          )}
        </div>
      </div>

      {trips.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900">Saved trips</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {trips.map((t) => (
              <Card key={t.id}>
                <CardContent className="pt-4 space-y-2">
                  <p className="font-semibold text-slate-900 text-sm">{t.title}</p>
                  <p className="text-xs text-slate-500">{t.plan.days.reduce((n, d) => n + d.stops.length, 0)} stops · {money(t.plan.total)} · {new Date(t.createdAt).toLocaleDateString()}</p>
                  <div className="flex gap-2 pt-1">
                    <Button size="sm" variant="outline" leftIcon={RotateCcw} onClick={() => { setPlan(t.plan); setActiveDay(0); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Open</Button>
                    <Button size="sm" variant="ghost" leftIcon={Trash2} onClick={() => deleteTrip(t.id)}>Delete</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}
>>>>>>> 4f302b9a59bd8d987badac1eeb3cb9650787f46e
    </div>
  );
};

export default TripPlanner;

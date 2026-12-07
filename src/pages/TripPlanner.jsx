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
    </div>
  );
};

export default TripPlanner;

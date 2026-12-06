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
    </div>
  );
};

export default TripPlanner;

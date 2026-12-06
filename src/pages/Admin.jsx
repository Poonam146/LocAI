import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Users, MapPin, Search, Bot, Plus, Trash2, Star } from 'lucide-react';
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Toast from '../components/ui/Toast';
import { useAppStore } from '../context/AppStore';
import { api } from '../api/client';
import { CATEGORIES } from '../data/mockData';

const CATS = ['Restaurant', 'Café', 'Hotel', 'Park', 'Tourist Place', 'Shopping', 'Hospital', 'Temple', 'Petrol Pump', 'ATM'];
const BLANK = { name: '', category: 'Café', location: '', budget: '₹100–₹400', rating: 4.0, distance: 1, description: '', image: '' };

const Bar = ({ label, value, max }) => (
  <div className="space-y-1">
    <div className="flex justify-between text-xs text-slate-600"><span className="truncate">{label}</span><span className="font-semibold">{value}</span></div>
    <div className="h-2 rounded-full bg-slate-100 overflow-hidden"><div className="h-full bg-indigo-500 rounded-full" style={{ width: `${max ? (value / max) * 100 : 0}%` }} /></div>
  </div>
);

export const Admin = () => {
  const { places, addPlace, removePlace } = useAppStore();
  const [toast, setToast] = useState({ isVisible: false, message: '', type: 'success' });
  const [data, setData] = useState(null);
  const refresh = useCallback(() => api.get('/admin/stats').then(setData).catch((e) => setToast({ isVisible: true, message: e.message, type: 'error' })), []);
  useEffect(() => { refresh(); }, [refresh]);
  const [form, setForm] = useState(BLANK);
  const [errors, setErrors] = useState({});
  const [filter, setFilter] = useState('');
  const notify = (message, type = 'success') => setToast({ isVisible: true, message, type });

  const byCategory = data?.placesByCategory.map((c) => ({ c: c.category, n: c.count })) || [];
  const topSearches = data?.topSearches.map((t) => [t.q, t.count]) || [];
  const sentiment = data?.sentiment || { positive: 0, neutral: 0, negative: 0 };
  const geminiShare = data?.geminiShare ?? 0;
  const visible = places.filter((p) => `${p.name} ${p.category}`.toLowerCase().includes(filter.toLowerCase()));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.location.trim()) e.location = 'Location is required';
    if (form.rating < 1 || form.rating > 5) e.rating = 'Rating must be 1–5';
    if (form.distance < 0) e.distance = 'Must be ≥ 0';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await addPlace({
        name: form.name.trim(), category: form.category, location: form.location.trim(), budget: form.budget,
        rating: Number(form.rating), distance: Number(form.distance), description: form.description,
        ...(form.image.trim() ? { image: form.image.trim() } : {}),
      });
      setForm(BLANK);
      notify(`${form.name} added`);
      refresh();
    } catch (err) {
      notify(err.message || 'Could not add place', 'error');
    }
  };

  const handleRemove = async (p) => {
    if (!window.confirm(`Remove ${p.name}? This also deletes its reviews.`)) return;
    try {
      await removePlace(p.id);
      notify(`${p.name} removed`);
      refresh();
    } catch (err) {
      notify(err.message || 'Could not remove place', 'error');
    }
  };

  const stats = [
    { label: 'Places', value: data?.totals.places ?? places.length, icon: MapPin },
    { label: 'Categories', value: CATEGORIES.length, icon: Shield },
    { label: 'Searches logged', value: data?.totals.searches ?? 0, icon: Search },
    { label: 'AI chats', value: data?.totals.chats ?? 0, icon: Bot },
    { label: 'Users', value: data?.totals.users ?? 0, icon: Users },
  ];

  return (
    <div className="space-y-6">
      <Toast isVisible={toast.isVisible} message={toast.message} type={toast.type} onClose={() => setToast((t) => ({ ...t, isVisible: false }))} />
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Control Portal</h1>
          <p className="text-sm text-slate-500">Manage places, review analytics and see what users search for.</p>
        </div>
        <Badge variant="error" icon={Shield}>Admin</Badge>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {stats.map((s) => (
          <Card key={s.label}><CardContent className="pt-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center"><s.icon className="w-4 h-4" /></div>
            <div><p className="text-xl font-bold text-slate-900 leading-none">{s.value}</p><p className="text-[11px] text-slate-500 mt-1">{s.label}</p></div>
          </CardContent></Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader><CardTitle>Places by category</CardTitle></CardHeader>
          <CardContent className="space-y-3">{byCategory.map(({ c, n }) => <Bar key={c} label={c} value={n} max={Math.max(...byCategory.map((x) => x.n), 1)} />)}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Most searched</CardTitle><CardDescription>From the Explore page and Assistant.</CardDescription></CardHeader>
          <CardContent className="space-y-3">
            {topSearches.length ? topSearches.map(([q, n]) => <Bar key={q} label={q} value={n} max={topSearches[0][1]} />) : <p className="text-xs text-slate-500">No searches yet — try the Explore page.</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>AI analytics</CardTitle><CardDescription>Review sentiment and assistant usage.</CardDescription></CardHeader>
          <CardContent className="space-y-3">
            <Bar label="Positive reviews" value={sentiment.positive} max={Math.max(...Object.values(sentiment), 1)} />
            <Bar label="Neutral reviews" value={sentiment.neutral} max={Math.max(...Object.values(sentiment), 1)} />
            <Bar label="Negative reviews" value={sentiment.negative} max={Math.max(...Object.values(sentiment), 1)} />
            <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">Assistant answers by Gemini: <span className="font-semibold">{geminiShare}%</span> of chat answers (rest use the built-in engine)</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Add a new place</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input label="Name" value={form.name} error={errors.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <div className="space-y-1.5">
              <label htmlFor="cat" className="block text-xs font-semibold uppercase tracking-wider text-slate-600">Category</label>
              <select id="cat" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full bg-white border border-slate-200 rounded-lg text-sm py-2.5 px-3.5">{CATS.map((c) => <option key={c}>{c}</option>)}</select>
            </div>
            <Input label="Area" value={form.location} error={errors.location} placeholder="Gachibowli, Hyderabad" onChange={(e) => setForm({ ...form, location: e.target.value })} />
            <Input label="Budget range" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} helperText="e.g. ₹100–₹400" />
            <Input label="Rating (1–5)" type="number" step="0.1" value={form.rating} error={errors.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} />
            <Input label="Distance (km)" type="number" step="0.1" value={form.distance} error={errors.distance} onChange={(e) => setForm({ ...form, distance: e.target.value })} />
            <div className="md:col-span-2"><Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <Input label="Image URL (optional)" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
            <div className="md:col-span-3"><Button type="submit" leftIcon={Plus}>Add place</Button></div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
          <CardTitle>All places ({visible.length})</CardTitle>
          <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter…" className="border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-indigo-500/20" aria-label="Filter places" />
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100"><th className="py-2 pr-3">Name</th><th className="pr-3">Category</th><th className="pr-3">Rating</th><th className="pr-3">Budget</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {visible.map((p) => (
                <tr key={p.id} className="border-b border-slate-50 hover:bg-slate-50/60">
                  <td className="py-2.5 pr-3"><Link to={`/places/${p.id}`} className="font-semibold text-slate-900 hover:text-indigo-600">{p.name}</Link></td>
                  <td className="pr-3 text-slate-600">{p.category}</td>
                  <td className="pr-3"><span className="inline-flex items-center gap-1"><Star className="w-3 h-3 fill-amber-400 text-amber-400" />{p.rating}</span></td>
                  <td className="pr-3 text-slate-600">{p.budget}</td>
                  <td className="text-right"><Button size="sm" variant="ghost" leftIcon={Trash2} onClick={() => handleRemove(p)}>Remove</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
};

export default Admin;

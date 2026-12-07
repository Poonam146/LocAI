<<<<<<< HEAD
import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogOut, LogIn, UserPlus } from 'lucide-react';
=======
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Map, Save, LogOut, Search } from 'lucide-react';
>>>>>>> 4f302b9a59bd8d987badac1eeb3cb9650787f46e
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import Button from '../components/ui/Button';
<<<<<<< HEAD
import { useAuth } from '../context/AuthContext';

export const Profile = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!isAuthenticated || !user) {
    return (
      <div className="space-y-6 max-w-3xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">User Profile</h1>
            <p className="text-sm text-slate-500">Sign in to view and manage your LocAI profile.</p>
          </div>
          <Badge variant="indigo">Route: /profile</Badge>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>You are not signed in</CardTitle>
            <CardDescription>
              Sign in with your existing account or create a new LocAI account to personalize your experience.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Link to="/login">
              <Button variant="primary" leftIcon={LogIn}>
                Sign In
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="secondary" leftIcon={UserPlus}>
                Create Account
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }
=======
import Input from '../components/ui/Input';
import Toast from '../components/ui/Toast';
import { LOCATIONS } from '../data/dashboard';
import { useAppStore } from '../context/AppStore';
import { INTEREST_CATEGORIES } from '../utils/aiEngine';
import { cn } from '../utils/cn';

export const Profile = () => {
  const { user, updateProfile, savedIds, trips, stats, recentSearches, logout } = useAppStore();
  const navigate = useNavigate();
  const initial = { name: user.name, email: user.email, ...user.prefs };
  const [form, setForm] = useState(initial);
  const [toast, setToast] = useState({ isVisible: false, message: '', type: 'success' });

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const toggleInterest = (i) => set('interests', form.interests.includes(i) ? form.interests.filter((x) => x !== i) : [...form.interests, i]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setToast({ isVisible: true, message: 'Enter a name and a valid email.', type: 'error' });
      return;
    }
    try {
      const { name, email, ...rest } = form;
      await updateProfile({ name: name.trim(), email: email.trim(), prefs: { ...rest, budget: Number(rest.budget) || 0 } });
      setToast({ isVisible: true, message: 'Preferences saved', type: 'success' });
    } catch (err) {
      setToast({ isVisible: true, message: err.message || 'Could not save', type: 'error' });
    }
  };

  const recent = recentSearches;
>>>>>>> 4f302b9a59bd8d987badac1eeb3cb9650787f46e

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <Toast isVisible={toast.isVisible} message={toast.message} type={toast.type} onClose={() => setToast((t) => ({ ...t, isVisible: false }))} />
      <div>
        <h1 className="text-2xl font-bold text-slate-900">User Profile</h1>
        <p className="text-sm text-slate-500">Manage account details and the preferences LocAI uses for recommendations.</p>
      </div>

      <Card>
<<<<<<< HEAD
        <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
          <div className="flex items-center gap-4">
            <Avatar name={user.name} size="xl" status="online" />
            <div>
              <CardTitle>{user.name}</CardTitle>
              <CardDescription>{user.email}</CardDescription>
              <div className="mt-2">
                <Badge variant="indigo" size="sm">{user.role || 'Local Explorer'}</Badge>
              </div>
            </div>
=======
        <CardHeader className="flex flex-row items-center gap-4 space-y-0">
          <Avatar name={user.name} size="xl" status="online" />
          <div className="flex-1">
            <CardTitle>{user.name}</CardTitle>
            <CardDescription>{user.email}</CardDescription>
            <div className="mt-2"><Badge variant="indigo" size="sm">{user.role === 'admin' ? 'Admin' : 'Local Explorer'}</Badge></div>
>>>>>>> 4f302b9a59bd8d987badac1eeb3cb9650787f46e
          </div>
          <Button
            variant="outline"
            size="sm"
            leftIcon={LogOut}
            onClick={handleLogout}
            className="bg-white text-rose-600 border-rose-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300"
          >
            Sign Out
          </Button>
        </CardHeader>
        <CardContent>
<<<<<<< HEAD
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 font-mono">
            Status: Authenticated as {user.email}
=======
          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              { label: 'Saved places', value: savedIds.length, icon: Heart, to: '/saved' },
              { label: 'Trips planned', value: trips.length, icon: Map, to: '/trip-planner' },
              { label: 'Searches', value: stats.searches, icon: Search, to: '/explore' },
            ].map((s) => (
              <Link key={s.label} to={s.to} className="rounded-xl border border-slate-200 p-3 hover:bg-slate-50 transition-colors">
                <s.icon className="w-4 h-4 mx-auto text-indigo-600" />
                <p className="text-xl font-bold text-slate-900 mt-1">{s.value}</p>
                <p className="text-[11px] text-slate-500">{s.label}</p>
              </Link>
            ))}
>>>>>>> 4f302b9a59bd8d987badac1eeb3cb9650787f46e
          </div>
        </CardContent>
      </Card>

      <form onSubmit={handleSave}>
        <Card>
          <CardHeader>
            <CardTitle>Preferences</CardTitle>
            <CardDescription>Used as defaults in the Trip Planner and AI Assistant.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Name" value={form.name} onChange={(e) => set('name', e.target.value)} />
              <Input label="Email" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} />
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600" htmlFor="city">Home city</label>
                <select id="city" value={form.city} onChange={(e) => set('city', e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg text-sm py-2.5 px-3.5">
                  {LOCATIONS.map((l) => <option key={l}>{l}</option>)}
                </select>
              </div>
              <Input label="Default trip budget (₹)" type="number" min="0" value={form.budget} onChange={(e) => set('budget', e.target.value)} />
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600" htmlFor="lang">Language</label>
                <select id="lang" value={form.language} onChange={(e) => set('language', e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg text-sm py-2.5 px-3.5">
                  {['English', 'Telugu', 'Hindi', 'Tamil'].map((l) => <option key={l}>{l}</option>)}
                </select>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">Interests</p>
              <div className="flex flex-wrap gap-2">
                {Object.keys(INTEREST_CATEGORIES).map((i) => (
                  <button type="button" key={i} onClick={() => toggleInterest(i)} className={cn('px-3 py-1.5 rounded-full text-xs font-semibold border', form.interests.includes(i) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50')}>{i}</button>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" className="accent-indigo-600" checked={form.emailAlerts} onChange={(e) => set('emailAlerts', e.target.checked)} /> Email me weekly local recommendations
            </label>

            <div className="flex gap-2">
              <Button type="submit" leftIcon={Save}>Save changes</Button>
              <Button type="button" variant="outline" onClick={() => setForm(initial)}>Discard</Button>
            </div>
          </CardContent>
        </Card>
      </form>

      {recent.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Recent searches</CardTitle></CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {recent.map((q) => <Link key={q} to={`/explore?q=${encodeURIComponent(q)}`} className="text-xs px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700">{q}</Link>)}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle>Account</CardTitle><CardDescription>Signed in as {user.email}.</CardDescription></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {user.role === 'admin' && <Button variant="outline" size="sm" onClick={() => navigate('/admin')}>Open admin portal</Button>}
          <Button variant="danger" size="sm" leftIcon={LogOut} onClick={() => { logout(); navigate('/'); }}>Log out</Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default Profile;

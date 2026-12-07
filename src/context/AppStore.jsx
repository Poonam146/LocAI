import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, ApiError, tokenStore } from '../api/client';
import { PLACES as BUNDLED_PLACES } from '../data/places';

const StoreContext = createContext(null);

const DEFAULT_PREFS = { city: 'Hyderabad, India', budget: 1500, interests: [], language: 'English', emailAlerts: true };
const EMPTY_STATS = { searches: 0, trips: 0, saved: 0 };

export const AppStoreProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [places, setPlaces] = useState([]);
  const [placesLoading, setPlacesLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [savedIds, setSavedIds] = useState([]);
  const [collections, setCollections] = useState([]);
  const [trips, setTrips] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [recentSearches, setRecentSearches] = useState([]);

  // ---------- data loaders ----------
  const loadPlaces = useCallback(async () => {
    try {
      const { places: list } = await api.get('/places');
      setPlaces(list);
      setOffline(false);
    } catch {
      // API down: browse the bundled sample data read-only.
      setPlaces(BUNDLED_PLACES);
      setOffline(true);
    } finally {
      setPlacesLoading(false);
    }
  }, []);

  const loadAccount = useCallback(async () => {
    const [me, cols, tr] = await Promise.all([api.get('/me'), api.get('/me/collections'), api.get('/me/trips')]);
    setUser(me.user);
    setSavedIds(me.user.savedIds);
    setStats(me.stats);
    setRecentSearches(me.recentSearches);
    setCollections(cols.collections);
    setTrips(tr.trips);
  }, []);

  const clearAccount = useCallback(() => {
    setUser(null); setSavedIds([]); setCollections([]); setTrips([]); setStats(EMPTY_STATS); setRecentSearches([]);
  }, []);

  useEffect(() => {
    loadPlaces();
    (async () => {
      if (tokenStore.get()) {
        try { await loadAccount(); } catch { tokenStore.clear(); }
      }
      setAuthReady(true);
    })();
  }, [loadPlaces, loadAccount]);

  // ---------- auth ----------
  const finishAuth = async ({ token }) => {
    tokenStore.set(token);
    await loadAccount();
  };
  const login = async (email, password) => finishAuth(await api.post('/auth/login', { email, password }));
  const register = async (name, email, password) => finishAuth(await api.post('/auth/register', { name, email, password }));
  const logout = () => { tokenStore.clear(); clearAccount(); };

  const requireLogin = () => {
    if (user) return true;
    window.location.assign(`/login?next=${encodeURIComponent(window.location.pathname)}`);
    return false;
  };

  // ---------- saved places & collections (optimistic) ----------
  const isSaved = useCallback((id) => savedIds.includes(id), [savedIds]);

  const toggleSaved = useCallback(async (id) => {
    if (!user) return requireLogin();
    const has = savedIds.includes(id);
    const prev = { savedIds, collections };
    setSavedIds(has ? savedIds.filter((x) => x !== id) : [...savedIds, id]);
    if (has) setCollections((cs) => cs.map((c) => ({ ...c, placeIds: c.placeIds.filter((x) => x !== id) })));
    try {
      await (has ? api.del(`/me/saved/${id}`) : api.put(`/me/saved/${id}`));
    } catch {
      setSavedIds(prev.savedIds); setCollections(prev.collections);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, savedIds, collections]);

  const createCollection = async (name) => {
    if (!requireLogin()) return;
    const { collection } = await api.post('/me/collections', { name });
    setCollections((cs) => [...cs, collection]);
  };

  const deleteCollection = async (id) => {
    await api.del(`/me/collections/${id}`);
    setCollections((cs) => cs.filter((c) => c.id !== id));
  };

  const toggleInCollection = async (collectionId, placeId) => {
    const col = collections.find((c) => c.id === collectionId);
    if (!col) return;
    const has = col.placeIds.includes(placeId);
    const { collection } = await (has
      ? api.del(`/me/collections/${collectionId}/places/${placeId}`)
      : api.put(`/me/collections/${collectionId}/places/${placeId}`));
    setCollections((cs) => cs.map((c) => (c.id === collectionId ? collection : c)));
    if (!has) setSavedIds((s) => (s.includes(placeId) ? s : [...s, placeId]));
  };

  // ---------- trips ----------
  const saveTrip = async (trip) => {
    if (!requireLogin()) return;
    const { trip: saved } = await api.post('/me/trips', { title: trip.title, plan: trip.plan });
    setTrips((t) => [saved, ...t]);
    setStats((s) => ({ ...s, trips: s.trips + 1 }));
  };

  const deleteTrip = async (id) => {
    await api.del(`/me/trips/${id}`);
    setTrips((t) => t.filter((x) => x.id !== id));
    setStats((s) => ({ ...s, trips: Math.max(0, s.trips - 1) }));
  };

  // ---------- profile ----------
  const updateProfile = async (patch) => {
    const { user: updated } = await api.put('/me', patch);
    setUser(updated);
    return updated;
  };

  // ---------- admin ----------
  const addPlace = async (place) => {
    await api.post('/places', place);
    await loadPlaces();
  };
  const removePlace = async (id) => {
    await api.del(`/places/${id}`);
    setSavedIds((s) => s.filter((x) => x !== id));
    await loadPlaces();
  };

  const value = useMemo(
    () => ({
      user, authReady, places, placesLoading, offline, savedIds, collections, trips, stats, recentSearches,
      prefs: user?.prefs || DEFAULT_PREFS,
      isSaved, toggleSaved, createCollection, deleteCollection, toggleInCollection,
      saveTrip, deleteTrip, updateProfile, addPlace, removePlace, loadPlaces,
      login, register, logout,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, authReady, places, placesLoading, offline, savedIds, collections, trips, stats, recentSearches, isSaved, toggleSaved]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAppStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useAppStore must be used inside <AppStoreProvider>');
  return ctx;
};

export { ApiError };

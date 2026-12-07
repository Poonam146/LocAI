import React, { useState } from 'react';
import { Bookmark, FolderPlus, Trash2, Share2, FolderOpen } from 'lucide-react';
import PlaceCard from '../components/common/PlaceCard';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/ui/Button';
import Toast from '../components/ui/Toast';
import { useAppStore } from '../context/AppStore';
import { cn } from '../utils/cn';

export const Saved = () => {
  const { places, savedIds, collections, createCollection, deleteCollection, toggleInCollection } = useAppStore();
  const [activeId, setActiveId] = useState('all');
  const [newName, setNewName] = useState('');
  const [toast, setToast] = useState({ isVisible: false, message: '', type: 'info' });

  const notify = (message, type = 'success') => setToast({ isVisible: true, message, type });

  const savedPlaces = places.filter((p) => savedIds.includes(p.id));
  const active = collections.find((c) => c.id === activeId);
  const visible = active ? savedPlaces.filter((p) => active.placeIds.includes(p.id)) : savedPlaces;

  const attempt = async (fn, okMsg) => {
    try {
      await fn();
      if (okMsg) notify(okMsg);
    } catch (err) {
      notify(err.message || 'Something went wrong', 'error');
    }
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const name = newName.trim();
    setNewName('');
    attempt(() => createCollection(name), `Collection “${name}” created`);
  };

  const handleShare = async () => {
    const text = `${active ? active.name : 'My saved places'} on LocAI:\n` + visible.map((p) => `• ${p.name} (${p.rating}★)`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      notify('List copied — paste it to share with friends');
    } catch {
      notify('Could not copy to clipboard', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <Toast isVisible={toast.isVisible} message={toast.message} type={toast.type} onClose={() => setToast((t) => ({ ...t, isVisible: false }))} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Saved Places</h1>
          <p className="text-sm text-slate-500">{savedPlaces.length} saved · {collections.length} collections</p>
        </div>
        {visible.length > 0 && <Button variant="outline" size="sm" leftIcon={Share2} onClick={handleShare}>Share list</Button>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-3 space-y-3">
          <div className="bg-white border border-slate-200/80 rounded-xl p-3 space-y-1">
            <button onClick={() => setActiveId('all')} className={cn('w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium', activeId === 'all' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50')}>
              <span className="flex items-center gap-2"><Bookmark className="w-4 h-4" /> All saved</span>
              <span className="text-xs text-slate-400">{savedPlaces.length}</span>
            </button>
            {collections.map((c) => (
              <div key={c.id} className={cn('group flex items-center rounded-lg', activeId === c.id ? 'bg-indigo-50' : 'hover:bg-slate-50')}>
                <button onClick={() => setActiveId(c.id)} className={cn('flex-1 flex items-center justify-between px-3 py-2 text-sm font-medium text-left', activeId === c.id ? 'text-indigo-700' : 'text-slate-700')}>
                  <span className="flex items-center gap-2 truncate"><FolderOpen className="w-4 h-4 shrink-0" /> {c.name}</span>
                  <span className="text-xs text-slate-400">{c.placeIds.length}</span>
                </button>
                <button onClick={() => { attempt(() => deleteCollection(c.id), 'Collection deleted'); if (activeId === c.id) setActiveId('all'); }} className="p-2 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 focus:opacity-100" aria-label={`Delete ${c.name}`}>
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
          <form onSubmit={handleCreate} className="flex gap-2">
            <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="New collection…" className="flex-1 min-w-0 px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20" />
            <Button type="submit" size="sm" leftIcon={FolderPlus}>Add</Button>
          </form>
        </aside>

        <section className="lg:col-span-9">
          {visible.length === 0 ? (
            <EmptyState icon={Bookmark} title={active ? 'This collection is empty' : 'No saved places yet'} description={active ? 'Add places from the list below or tap ♥ on any place.' : 'Tap the heart on any place to save it here.'} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {visible.map((p) => (
                <div key={p.id} className="space-y-2">
                  <PlaceCard place={p} />
                  {collections.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {collections.map((c) => (
                        <button key={c.id} onClick={() => attempt(() => toggleInCollection(c.id, p.id))} className={cn('text-[11px] font-semibold px-2 py-1 rounded-md border transition-colors', c.placeIds.includes(p.id) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50')}>
                          {c.placeIds.includes(p.id) ? '✓ ' : '+ '}{c.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Saved;

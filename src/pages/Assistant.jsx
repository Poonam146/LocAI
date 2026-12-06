import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bot, Send, Sparkles, User, MapPin, Star, CalendarRange } from 'lucide-react';
import Button from '../components/ui/Button';
import { useAppStore } from '../context/AppStore';
import { localAssistantReply, SUGGESTED_PROMPTS } from '../utils/aiEngine';
import { api } from '../api/client';
import { cn } from '../utils/cn';

const WELCOME = {
  role: 'assistant',
  text: "Hi! I'm LocAI, your local guide. Ask me for places, budgets, date spots, emergency help or a full-day plan.",
  places: [],
};

export const Assistant = () => {
  const { places, prefs } = useAppStore();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, thinking]);

  const send = async (text) => {
    const q = (text ?? input).trim();
    if (!q || thinking) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setThinking(true);
    let reply;
    try {
      reply = await api.post('/ai/chat', { message: q });
    } catch {
      reply = { ...localAssistantReply(q, places, prefs), source: 'local' };
    }
    // brief pause so the typing indicator is visible for instant local replies
    await new Promise((r) => setTimeout(r, 450));
    setMessages((m) => [...m, { role: 'assistant', ...reply }]);
    setThinking(false);
  };

  return (
    <div className="max-w-3xl mx-auto flex flex-col h-[calc(100vh-14rem)] min-h-[520px]">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2"><Bot className="w-6 h-6 text-indigo-600" /> AI Guide Assistant</h1>
        <p className="text-xs text-slate-500">Answers come from LocAI’s place database. Set GEMINI_API_KEY on the server for richer replies.</p>
      </div>

      <div className="flex-1 overflow-y-auto bg-white border border-slate-200/80 rounded-2xl p-4 space-y-4">
        {messages.map((m, i) => (
          <div key={i} className={cn('flex gap-3', m.role === 'user' && 'flex-row-reverse')}>
            <div className={cn('w-8 h-8 rounded-full flex items-center justify-center shrink-0', m.role === 'user' ? 'bg-slate-900 text-white' : 'bg-indigo-100 text-indigo-700')}>
              {m.role === 'user' ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
            </div>
            <div className={cn('max-w-[85%] space-y-2', m.role === 'user' && 'items-end')}>
              <div className={cn('rounded-2xl px-4 py-3 text-sm whitespace-pre-line leading-relaxed', m.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-sm' : 'bg-slate-100 text-slate-800 rounded-tl-sm')}>{m.text}</div>
              {m.role === 'assistant' && m.source === 'gemini' && <p className="text-[10px] font-semibold text-indigo-500 flex items-center gap-1"><Sparkles className="w-3 h-3" /> Gemini</p>}
              {m.places?.length > 0 && (
                <div className="grid gap-2">
                  {m.places.map((p) => (
                    <Link key={p.id} to={`/places/${p.id}`} className="flex gap-3 bg-white border border-slate-200 rounded-xl p-2 hover:border-indigo-300 transition-colors">
                      <img src={p.image} alt="" className="w-16 h-14 rounded-lg object-cover" loading="lazy" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-900 truncate">{p.name}</p>
                        <p className="text-[11px] text-slate-500 flex items-center gap-2"><span className="flex items-center gap-0.5"><Star className="w-3 h-3 fill-amber-400 text-amber-400" />{p.rating}</span><span className="flex items-center gap-0.5"><MapPin className="w-3 h-3" />{p.distance} km</span><span>{p.budget}</span></p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
              {m.itinerary && (
                <Button size="sm" variant="secondary" leftIcon={CalendarRange} onClick={() => navigate('/trip-planner')}>Fine-tune in Trip Planner</Button>
              )}
            </div>
          </div>
        ))}
        {thinking && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center"><Sparkles className="w-4 h-4" /></div>
            <div className="bg-slate-100 rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1" aria-label="LocAI is typing">
              {[0, 1, 2].map((d) => <span key={d} className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: `${d * 120}ms` }} />)}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="flex flex-wrap gap-2 mt-3">
        {SUGGESTED_PROMPTS.map((p) => (
          <button key={p} onClick={() => send(p)} disabled={thinking} className="text-xs font-medium px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 hover:bg-indigo-100 disabled:opacity-50">{p}</button>
        ))}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2 mt-3">
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask LocAI anything about the city…" className="flex-1 border border-slate-200 bg-white rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" aria-label="Message" />
        <Button type="submit" disabled={!input.trim() || thinking} rightIcon={Send}>Send</Button>
      </form>
    </div>
  );
};

export default Assistant;

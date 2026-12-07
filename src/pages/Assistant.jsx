<<<<<<< HEAD
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Send,
  Trash2,
  MapPin,
  Star,
  ArrowRight,
  Bot,
  User as UserIcon,
  Compass,
} from 'lucide-react';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { LOCATIONS } from '../data/dashboard';
import { generateAssistantResponse } from '../utils/assistantEngine';
import { useAuth } from '../context/AuthContext';

const CHAT_STORAGE_KEY = 'locai_assistant_messages';

const QUICK_PROMPTS = [
  'Best cafés to study with Wi-Fi',
  'Top-rated places nearby',
  'Budget spots under ₹500',
  "What's the weather like for exploring?",
  'Opening hours for Heritage Palace Fort',
  'Where should I eat dinner?',
];

const createWelcomeMessage = (userName, city) => ({
  id: 'welcome-1',
  sender: 'assistant',
  text: `Hi${userName ? ` ${userName}` : ''}! I'm **LocAI**, your AI local guide for **${city}**.\n\nAsk me for café recommendations, dinner spots, parks, budget-friendly places, opening hours, or local weather tips!`,
  places: [],
  followUps: [
    'Best cafés to study with Wi-Fi',
    'Top-rated places nearby',
    'Budget spots under ₹500',
  ],
  timestamp: new Date().toISOString(),
});

const renderFormattedText = (text) => {
  return text.split('\n').map((line, lineIdx) => {
    const parts = line.split(/(\*\*.*?\*\*)/g);
    return (
      <p key={lineIdx} className={lineIdx > 0 ? 'mt-1.5' : ''}>
        {parts.map((part, partIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={partIdx} className="font-semibold text-white">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return <React.Fragment key={partIdx}>{part}</React.Fragment>;
        })}
      </p>
    );
  });
};

export const Assistant = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [selectedCity, setSelectedCity] = useState(LOCATIONS[0]);
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(CHAT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore malformed storage
    }
    return [createWelcomeMessage(user?.name, LOCATIONS[0])];
  });

  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Ignore storage errors
    }
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const sendMessage = (promptText) => {
    const trimmed = (promptText ?? inputValue).trim();
    if (!trimmed || isTyping) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (promptText === undefined) {
      setInputValue('');
    }
    setIsTyping(true);

    setTimeout(() => {
      const reply = generateAssistantResponse(trimmed, selectedCity);
      const assistantMsg = {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        text: reply.text,
        places: reply.places || [],
        followUps: reply.followUps || [],
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setIsTyping(false);
    }, 450);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const handleClearChat = () => {
    const welcome = createWelcomeMessage(user?.name, selectedCity);
    setMessages([welcome]);
    localStorage.removeItem(CHAT_STORAGE_KEY);
    inputRef.current?.focus();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/25">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-white tracking-tight">Ask LocAI</h1>
              <Badge variant="indigo" size="sm">AI Guide</Badge>
            </div>
            <p className="text-sm text-slate-400">
              Ask about local spots, opening hours, budgets, and recommendations.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              aria-label="Select city"
              className="bg-transparent text-slate-200 font-medium focus:outline-none cursor-pointer"
            >
              {LOCATIONS.map((city) => (
                <option key={city} value={city} className="bg-slate-900 text-slate-100">
                  {city}
                </option>
              ))}
            </select>
          </div>

          <Button
            variant="outline"
            size="sm"
            leftIcon={Trash2}
            onClick={handleClearChat}
            title="Clear conversation"
          >
            New Chat
          </Button>
        </div>
      </div>

      {/* Quick Prompt Suggestions */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 shrink-0 mr-1">
          <Compass className="w-3.5 h-3.5 text-indigo-400" />
          Try:
        </span>
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => sendMessage(prompt)}
            disabled={isTyping}
            className="shrink-0 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-900 hover:bg-indigo-600/20 text-slate-300 hover:text-indigo-300 border border-slate-800 hover:border-indigo-500/40 transition-colors cursor-pointer disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Main Chat Container */}
      <Card className="flex flex-col h-[62vh] min-h-[440px]">
        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
              >
                {/* Avatar */}
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    isUser
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 text-indigo-300'
                  }`}
                >
                  {isUser ? <UserIcon className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                {/* Bubble & Attachments */}
                <div className={`max-w-[85%] sm:max-w-[75%] space-y-3 ${isUser ? 'items-end flex flex-col' : ''}`}>
                  <div
                    className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isUser
                        ? 'bg-indigo-600 text-white rounded-tr-sm'
                        : 'bg-slate-800/80 border border-slate-700/70 text-slate-200 rounded-tl-sm'
                    }`}
                  >
                    {isUser ? msg.text : renderFormattedText(msg.text)}
                  </div>

                  {/* Recommended Place Cards */}
                  {!isUser && msg.places && msg.places.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
                      {msg.places.map((place) => (
                        <button
                          key={place.id}
                          type="button"
                          onClick={() => navigate(`/places/${place.id}`)}
                          className="group flex items-center gap-3 p-2.5 rounded-xl bg-slate-950/70 hover:bg-slate-800/90 border border-slate-800 hover:border-indigo-500/40 text-left transition-all cursor-pointer"
                        >
                          <img
                            src={place.image}
                            alt={place.name}
                            className="w-14 h-14 rounded-lg object-cover shrink-0 bg-slate-800"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-slate-100 truncate group-hover:text-indigo-300 transition-colors">
                              {place.name}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate">
                              {place.category} • {place.budget}
                            </p>
                            <div className="flex items-center gap-2 mt-1 text-[11px]">
                              <span className="inline-flex items-center gap-0.5 text-amber-400 font-semibold">
                                <Star className="w-3 h-3 fill-amber-400" />
                                {place.rating}
                              </span>
                              <span className="text-emerald-400 font-medium">{place.openStatus}</span>
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 shrink-0 transition-colors" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Follow-up Chips */}
                  {!isUser && msg.followUps && msg.followUps.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {msg.followUps.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => sendMessage(chip)}
                          disabled={isTyping}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-900 hover:bg-indigo-600/20 text-indigo-300 border border-slate-700/80 hover:border-indigo-500/40 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 text-indigo-300 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-slate-800/80 border border-slate-700/70 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce [animation-delay:-0.3s]" />
                <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce [animation-delay:-0.15s]" />
                <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce" />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Composer */}
        <form
          onSubmit={handleSubmit}
          className="p-3 sm:p-4 border-t border-slate-800 bg-slate-950/60 flex items-center gap-2.5"
        >
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask LocAI anything about places, food, cafés, or hours..."
            className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-colors"
          />
          <Button
            type="submit"
            variant="primary"
            disabled={!inputValue.trim() || isTyping}
            rightIcon={Send}
            className="shrink-0"
          >
            Send
          </Button>
        </form>
      </Card>
=======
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
>>>>>>> 4f302b9a59bd8d987badac1eeb3cb9650787f46e
    </div>
  );
};

export default Assistant;

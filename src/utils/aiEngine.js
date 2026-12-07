// LocAI "AI" layer.
// Works fully offline with a rule-based natural-language parser so the demo never breaks.
// If VITE_GEMINI_API_KEY is set, the Assistant additionally asks Gemini to phrase the answer
// (see askGemini) — the ranked places still come from our own search.

const CATEGORY_KEYWORDS = {
  Café: ['cafe', 'café', 'coffee', 'brew', 'latte'],
  Restaurant: ['restaurant', 'food', 'biryani', 'eat', 'dinner', 'lunch', 'breakfast', 'dosa', 'kebab', 'veg'],
  Park: ['park', 'garden', 'walk', 'jog', 'picnic'],
  Hotel: ['hotel', 'stay', 'resort', 'room'],
  'Tourist Place': ['tourist', 'sightseeing', 'monument', 'museum', 'lake', 'fort', 'heritage', 'attraction'],
  Shopping: ['mall', 'shopping', 'shop', 'clothes'],
  Hospital: ['hospital', 'doctor', 'clinic', 'emergency', 'medical', 'ambulance'],
  Temple: ['temple', 'mandir', 'pray'],
  'Petrol Pump': ['petrol', 'fuel', 'pump', 'diesel', 'gas'],
  ATM: ['atm', 'cash', 'withdraw'],
};

const TAG_KEYWORDS = {
  'Great for studying': ['study', 'studying', 'work', 'wifi', 'wi-fi', 'quiet', 'laptop', 'read', 'reading'],
  'Perfect for dates': ['date', 'romantic', 'couple', 'anniversary'],
  'Family friendly': ['family', 'kids', 'children', 'parents'],
  'Budget friendly': ['cheap', 'affordable', 'budget', 'inexpensive', 'low cost'],
  'Great ambience': ['ambience', 'ambiance', 'vibe', 'scenic', 'view', 'peaceful'],
};

const STOP = new Set(['the', 'a', 'an', 'in', 'near', 'me', 'for', 'to', 'of', 'and', 'with', 'best', 'good', 'find', 'show', 'some', 'any', 'places', 'place', 'around', 'i', 'want', 'need', 'suggest', 'under', 'below', 'within', 'my', 'is', 'are', 'there', 'what', 'can', 'do', 'where', 'hyderabad', 'nearby', 'open', 'now']);

export const budgetRange = (place) => {
  const nums = (place.budget || '').match(/\d[\d,]*/g)?.map((n) => parseInt(n.replace(/,/g, ''), 10)) || [];
  if (nums.length >= 2) return { min: Math.min(...nums), max: Math.max(...nums) };
  if (nums.length === 1) return { min: nums[0], max: nums[0] };
  const fallback = [0, 200, 500, 1000, 2500][place.priceValue ?? 1] ?? 500;
  return { min: 0, max: fallback };
};

export const typicalCost = (place) => {
  const { min, max } = budgetRange(place);
  return Math.round((min + max) / 2 / 10) * 10;
};

export const parseQuery = (query = '') => {
  const q = query.toLowerCase();
  const intent = { categories: [], tags: [], maxBudget: null, openNow: false, sort: null, keywords: [] };

  const budget =
    q.match(/(?:under|below|within|less than|upto|up to|max|budget(?: of)?)\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]*)/) ||
    q.match(/(?:₹|rs\.?|inr)\s*(\d[\d,]*)/);
  if (budget) intent.maxBudget = parseInt(budget[1].replace(/,/g, ''), 10);

  Object.entries(CATEGORY_KEYWORDS).forEach(([cat, words]) => {
    if (words.some((w) => new RegExp(`\\b${w}`, 'i').test(q))) intent.categories.push(cat);
  });
  Object.entries(TAG_KEYWORDS).forEach(([tag, words]) => {
    if (words.some((w) => q.includes(w))) intent.tags.push(tag);
  });

  if (/open now|open today|right now/.test(q)) intent.openNow = true;
  if (/near|close|nearby|walking/.test(q)) intent.sort = 'distance';
  if (/best|top|highest|popular/.test(q)) intent.sort = 'rating';
  if (/cheap|affordable|budget/.test(q) && !intent.sort) intent.sort = 'price';

  const DISH_WORDS = ['biryani', 'dosa', 'kebab', 'veg'];
  const known = new Set(Object.values(CATEGORY_KEYWORDS).flat().concat(Object.values(TAG_KEYWORDS).flat()).filter((w) => !DISH_WORDS.includes(w)));
  intent.keywords = q
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP.has(w) && !known.has(w) && !/^\d+$/.test(w));

  return intent;
};

export const describeIntent = (intent) => {
  const parts = [];
  if (intent.categories.length) parts.push(intent.categories.join(' / '));
  if (intent.tags.length) parts.push(intent.tags.join(', '));
  if (intent.maxBudget) parts.push(`under ₹${intent.maxBudget}`);
  if (intent.openNow) parts.push('open now');
  if (intent.sort) parts.push(`sorted by ${intent.sort}`);
  return parts;
};

export const searchPlaces = (places, query) => {
  const intent = parseQuery(query);
  const hasFilter = intent.categories.length || intent.tags.length || intent.maxBudget || intent.keywords.length;
  if (!query?.trim()) return { intent, results: places };

  let pool = places;
  if (intent.categories.length) {
    const byCat = pool.filter((p) => intent.categories.includes(p.category));
    if (byCat.length) pool = byCat;
  }
  if (intent.maxBudget) pool = pool.filter((p) => budgetRange(p).min <= intent.maxBudget);
  if (intent.openNow) pool = pool.filter((p) => p.isOpen);

  const scored = pool
    .map((p) => {
      let score = p.rating * 6 + (p.recommendedScore || 0) * 0.15 - p.distance * 1.5;
      if (intent.tags.includes(p.aiTag)) score += 30;
      const hay = `${p.name} ${p.description} ${p.bestFor} ${(p.highlights || []).join(' ')} ${p.location}`.toLowerCase();
      intent.keywords.forEach((k) => {
        if (hay.includes(k)) score += 14;
      });
      if (intent.maxBudget && budgetRange(p).max <= intent.maxBudget) score += 8;
      return { place: p, score };
    })
    .filter(({ place, score }) => {
      if (intent.keywords.length && !intent.categories.length && !intent.tags.length) {
        const hay = `${place.name} ${place.description} ${place.bestFor} ${(place.highlights || []).join(' ')} ${place.location}`.toLowerCase();
        return intent.keywords.some((k) => hay.includes(k));
      }
      return hasFilter ? score > 0 : true;
    });

  scored.sort((a, b) => {
    if (intent.keywords.length) return b.score - a.score;
    if (intent.sort === 'distance') return a.place.distance - b.place.distance;
    if (intent.sort === 'price') return budgetRange(a.place).max - budgetRange(b.place).max;
    if (intent.sort === 'rating') return b.place.rating - a.place.rating;
    return b.score - a.score;
  });

  return { intent, results: scored.map((s) => s.place) };
};

// ---------- Itinerary ----------
const haversineKm = (a, b) => {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};

export const INTEREST_CATEGORIES = {
  Food: ['Restaurant', 'Café'],
  Culture: ['Tourist Place', 'Temple'],
  Nature: ['Park', 'Tourist Place'],
  Shopping: ['Shopping'],
  Relax: ['Café', 'Park', 'Hotel'],
};

const SLOTS = [
  { time: '9:00 AM', label: 'Morning', cats: ['Tourist Place', 'Park', 'Temple'], meal: false },
  { time: '11:00 AM', label: 'Late morning', cats: ['Tourist Place', 'Temple', 'Park'], meal: false },
  { time: '1:00 PM', label: 'Lunch', cats: ['Restaurant'], meal: true },
  { time: '3:00 PM', label: 'Afternoon', cats: ['Tourist Place', 'Shopping', 'Park'], meal: false },
  { time: '5:30 PM', label: 'Evening', cats: ['Café', 'Tourist Place'], meal: false },
  { time: '7:30 PM', label: 'Dinner', cats: ['Restaurant'], meal: true },
];

export const generateItinerary = ({ places, budget = 1500, days = 1, interests = [], people = 1 }) => {
  const wanted = new Set(interests.flatMap((i) => INTEREST_CATEGORIES[i] || []));
  const used = new Set();
  const perDayBudget = budget / days;
  const plan = [];

  for (let d = 0; d < days; d += 1) {
    let remaining = perDayBudget;
    let prev = null;
    const stops = [];

    SLOTS.forEach((slot) => {
      const candidates = places
        .filter((p) => slot.cats.includes(p.category) && !used.has(p.id))
        .map((p) => {
          const cost = typicalCost(p) * (p.category === 'Restaurant' || p.category === 'Café' ? people : 1);
          const travel = prev ? haversineKm(prev, p) : 0;
          let score = p.rating * 10 - travel * 3;
          if (wanted.size && wanted.has(p.category)) score += 12;
          if (cost > remaining) score -= 80;
          return { p, cost, travel, score };
        })
        .sort((a, b) => b.score - a.score);

      const pick = candidates[0];
      if (!pick || pick.cost > remaining + 0.001) return;
      const transport = Math.round(pick.travel * 14);
      if (pick.cost + transport > remaining) return;

      used.add(pick.p.id);
      remaining -= pick.cost + transport;
      prev = pick.p;
      stops.push({
        time: slot.time,
        label: slot.label,
        place: pick.p,
        cost: pick.cost,
        transport,
        travelKm: Math.round(pick.travel * 10) / 10,
        travelMin: Math.round(pick.travel * 3.5),
      });
    });

    plan.push({
      day: d + 1,
      stops,
      total: stops.reduce((s, x) => s + x.cost + x.transport, 0),
    });
  }

  return {
    days: plan,
    total: plan.reduce((s, d) => s + d.total, 0),
    budget,
    people,
  };
};

// ---------- Review sentiment (used in Admin analytics) ----------
const POS = ['great', 'excellent', 'amazing', 'good', 'love', 'wonderful', 'peaceful', 'clean', 'friendly', 'best', 'recommend'];
const NEG = ['bad', 'poor', 'dirty', 'crowded', 'slow', 'rude', 'expensive', 'worst', 'noisy', 'parking'];
export const sentimentOf = (text = '') => {
  const t = text.toLowerCase();
  const score = POS.filter((w) => t.includes(w)).length - NEG.filter((w) => t.includes(w)).length;
  return score > 0 ? 'positive' : score < 0 ? 'negative' : 'neutral';
};

// ---------- Assistant ----------
export const SUGGESTED_PROMPTS = [
  'Suggest a quiet café under ₹500',
  'Find places for a first date',
  'What can I do in Hyderabad in one day with ₹1500?',
  'Nearest hospital for an emergency',
  'Best family-friendly parks',
];

const money = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;

export const localAssistantReply = (query, places, prefs = {}) => {
  const q = query.toLowerCase();

  if (/itinerary|plan|one day|1 day|full day|two days|2 days|trip|spend a day/.test(q)) {
    const intent = parseQuery(query);
    const days = /two days|2 days|2-day/.test(q) ? 2 : /three days|3 days/.test(q) ? 3 : 1;
    const budget = intent.maxBudget || (q.match(/₹\s*(\d[\d,]*)/) ? parseInt(q.match(/₹\s*(\d[\d,]*)/)[1].replace(/,/g, ''), 10) : prefs.budget || 1500);
    const itinerary = generateItinerary({ places, budget, days, interests: prefs.interests || [] });
    const stopsText = itinerary.days[0].stops.map((s) => `${s.time} → ${s.place.name}`).join('\n');
    return {
      text: `Here's a ${days}-day plan within ${money(budget)}. Day 1:\n${stopsText}\n\nEstimated total: ${money(itinerary.total)}. Open the Trip Planner to tweak and save it.`,
      places: itinerary.days.flatMap((d) => d.stops.map((s) => s.place)).slice(0, 4),
      itinerary,
    };
  }

  if (/emergency|hospital|ambulance|doctor/.test(q)) {
    const em = (p) => (/emergency/i.test((p.highlights || []).join(' ')) ? 0 : 1);
    const hospitals = places.filter((p) => p.category === 'Hospital').sort((a, b) => em(a) - em(b) || a.distance - b.distance);
    if (hospitals.length) {
      const h = hospitals[0];
      return {
        text: `The nearest emergency-ready facility is ${h.name} (${h.distance} km away, ${h.location}). ${h.openStatus}. In a life-threatening emergency call 112 first.`,
        places: hospitals.slice(0, 3),
      };
    }
  }

  const { intent, results } = searchPlaces(places, query);
  if (!results.length) {
    return { text: "I couldn't find a close match. Try a category (café, park, temple…), a budget like 'under ₹500', or a mood like 'family friendly'.", places: [] };
  }
  const top = results.slice(0, 3);
  const criteria = describeIntent(intent);
  const lines = top.map((p, i) => `${i + 1}. ${p.name} — ${p.rating}★, ${p.distance} km, ${p.budget || p.priceRange}. ${p.aiTag ? `Tagged "${p.aiTag}".` : ''}`);
  return {
    text: `${criteria.length ? `I looked for ${criteria.join(' · ')}. ` : ''}Top picks:\n${lines.join('\n')}\n\n${top[0].aiRecommendation}`,
    places: top,
  };
};

const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_MODEL = import.meta.env.VITE_GEMINI_MODEL || 'gemini-2.0-flash';

export const hasGemini = Boolean(GEMINI_KEY);

const askGemini = async (query, candidates) => {
  const context = candidates.map((p) => ({
    name: p.name, category: p.category, rating: p.rating, distanceKm: p.distance, budget: p.budget,
    bestFor: p.bestFor, open: p.openStatus, highlights: p.highlights,
  }));
  const prompt = `You are LocAI, a friendly local guide for Hyderabad, India. Answer the user's question in under 120 words using ONLY these places (do not invent others). Use ₹ for prices.\n\nPlaces: ${JSON.stringify(context)}\n\nUser: ${query}`;
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_KEY}`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }) }
  );
  if (!res.ok) throw new Error(`Gemini ${res.status}`);
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
};

export const assistantReply = async (query, places, prefs) => {
  const local = localAssistantReply(query, places, prefs);
  if (!hasGemini || local.itinerary) return { ...local, source: 'local' };
  try {
    const candidates = (local.places.length ? local.places : places.slice(0, 6));
    const text = await askGemini(query, candidates);
    return text ? { ...local, text, source: 'gemini' } : { ...local, source: 'local' };
  } catch {
    return { ...local, source: 'local' };
  }
};

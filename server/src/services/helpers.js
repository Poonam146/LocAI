const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DEFAULT_IMG = 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80';

export const userDto = (u) => ({
  id: String(u._id),
  name: u.name,
  email: u.email,
  role: u.role,
  prefs: u.prefs,
  savedIds: u.savedIds,
});

export const placeSummary = (p) => ({
  id: p.id, name: p.name, category: p.category, image: p.image, location: p.location,
  rating: p.rating, distance: p.distance, budget: p.budget, priceRange: p.priceRange,
});

const timeAgo = (date) => {
  const mins = Math.max(1, Math.round((Date.now() - new Date(date).getTime()) / 60000));
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs > 1 ? 's' : ''} ago`;
  const days = Math.round(hrs / 24);
  return `${days} day${days > 1 ? 's' : ''} ago`;
};

export const reviewDto = (r) => ({
  id: String(r._id),
  name: r.name,
  avatar: r.avatar || '',
  rating: r.rating,
  date: r.dateLabel || timeAgo(r.createdAt),
  text: r.text,
  helpfulCount: r.helpfulCount,
});

export const haversineKm = (lat1, lon1, lat2, lon2) => {
  const toRad = (d) => (d * Math.PI) / 180;
  const a = Math.sin(toRad(lat2 - lat1) / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(toRad(lon2 - lon1) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
};

// Fill every field the frontend's PlaceCard / PlaceDetails expects.
export const withPlaceDefaults = (input) => {
  const priceValue = input.priceValue ?? 1;
  const image = input.image || DEFAULT_IMG;
  const rating = input.rating ?? 0;
  return {
    reviewCount: 0,
    isOpen: true,
    openStatus: input.isOpen === false ? 'Closed' : 'Open Now',
    aiTag: 'Budget friendly',
    bestFor: input.category,
    idealTime: '10 AM – 6 PM',
    highlights: [],
    website: '',
    phone: '',
    recommendedScore: Math.round(rating * 18),
    aiRecommendation: `LocAI recommends ${input.name} — added by the LocAI team.`,
    reviewSummary: { summaryText: 'No reviews yet.', pros: [], cons: [] },
    latitude: 17.4 + Math.random() * 0.05,
    longitude: 78.4 + Math.random() * 0.08,
    ...input,
    priceValue,
    priceRange: '₹'.repeat(priceValue),
    image,
    images: input.images?.length ? input.images : [image],
    address: input.address || `${input.location}, Telangana`,
    openingHours: input.openingHours || Object.fromEntries(DAYS.map((d) => [d, '9:00 AM – 9:00 PM'])),
  };
};

export const priceValueFromBudget = (budget = '') => {
  const hi = Math.max(0, ...(budget.match(/\d[\d,]*/g) || []).map((n) => parseInt(n.replace(/,/g, ''), 10)));
  return hi <= 300 ? 1 : hi <= 800 ? 2 : hi <= 2000 ? 3 : 4;
};

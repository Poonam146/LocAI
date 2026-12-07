import { PLACES } from '../data/places';

const TIME_SLOTS = [
  { label: 'Morning', time: '9:00 AM' },
  { label: 'Afternoon', time: '1:00 PM' },
  { label: 'Evening', time: '5:00 PM' },
  { label: 'Night', time: '8:00 PM' },
];

export const INTEREST_OPTIONS = [
  { id: 'Café', label: 'Cafés & Coffee' },
  { id: 'Restaurant', label: 'Food & Dining' },
  { id: 'Park', label: 'Nature & Parks' },
  { id: 'Tourist Place', label: 'Heritage & Sightseeing' },
  { id: 'Shopping', label: 'Shopping & Fun' },
  { id: 'Hotel', label: 'Luxury & Stay' },
];

export const BUDGET_OPTIONS = [
  { id: 'budget', label: 'Budget (Under ₹500)', maxPrice: 2 },
  { id: 'moderate', label: 'Moderate (₹500–₹2000)', maxPrice: 3 },
  { id: 'luxury', label: 'Luxury (All Inclusive)', maxPrice: 5 },
];

export const estimateStopCost = (priceValue = 2) => {
  if (priceValue <= 1) return 100;
  if (priceValue === 2) return 400;
  if (priceValue === 3) return 1500;
  return 8000;
};

export const generateItinerary = ({
  city = 'Hyderabad, India',
  days = 2,
  budget = 'moderate',
  interests = [],
}) => {
  const budgetConfig =
    BUDGET_OPTIONS.find((b) => b.id === budget) || BUDGET_OPTIONS[1];

  // Score places based on interest match, budget fit, and rating
  const scored = PLACES.map((place) => {
    let score = place.recommendedScore || place.rating * 18;
    if (interests.length > 0 && interests.includes(place.category)) {
      score += 30;
    }
    if (place.priceValue <= budgetConfig.maxPrice) {
      score += 15;
    } else {
      score -= 10;
    }
    return { place, score };
  }).sort((a, b) => b.score - a.score);

  const stopsPerDay = Math.min(3, Math.max(2, Math.ceil(scored.length / days)));
  const dayPlans = [];
  let cursor = 0;

  for (let d = 1; d <= days; d += 1) {
    const dayStops = [];
    for (let s = 0; s < stopsPerDay; s += 1) {
      const picked = scored[cursor % scored.length].place;
      cursor += 1;
      const slot = TIME_SLOTS[s % TIME_SLOTS.length];
      dayStops.push({
        stopId: `day${d}-stop${s}-${picked.id}-${cursor}`,
        timeSlot: slot.label,
        time: slot.time,
        place: picked,
        notes: picked.aiTag || picked.bestFor,
      });
    }
    dayPlans.push({
      day: d,
      title:
        d === 1
          ? `Exploring ${city.split(',')[0]}`
          : d === 2
          ? 'Local Gems & Culture'
          : 'Relax & Leisure',
      stops: dayStops,
    });
  }

  return {
    id: `trip-${Date.now()}`,
    name: `${days}-Day ${city.split(',')[0]} Trip`,
    city,
    days,
    budget,
    interests,
    dayPlans,
    createdAt: new Date().toISOString(),
  };
};

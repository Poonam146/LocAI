import { PLACES } from '../data/places';
import { WEATHER_DATA, AI_INSIGHTS } from '../data/dashboard';

const getTodayDayName = () =>
  new Date().toLocaleDateString('en-US', { weekday: 'long' });

const formatPlaceHighlight = (place) => {
  const today = getTodayDayName();
  const hours = place.openingHours?.[today] || 'Open daily';
  return `• **${place.name}** (${place.category} • ⭐ ${place.rating}) — ${place.location}. Budget: ${place.budget}. Today's hours: ${hours}.`;
};

export const generateAssistantResponse = (query, selectedCity = 'Hyderabad, India') => {
  const text = query.trim();
  const lower = text.toLowerCase();
  const weather = WEATHER_DATA[selectedCity] || WEATHER_DATA['Hyderabad, India'];
  const insight = AI_INSIGHTS[selectedCity] || AI_INSIGHTS['Hyderabad, India'];

  // 1. Greetings
  if (/^(hi|hello|hey|namaste|hii+|hola)\b/.test(lower)) {
    return {
      text: `Hey there! I'm **LocAI**, your local discovery assistant. Currently tuned to **${selectedCity}** (${weather.temp}, ${weather.condition}).\n\nAsk me about cafés to work from, restaurants, parks, tourist spots, opening hours, or budget-friendly places!`,
      places: [],
      followUps: [
        'Best cafés with Wi-Fi',
        'Top-rated places nearby',
        'Budget spots under ₹500',
      ],
    };
  }

  // 2. Specific place match
  const directMatches = PLACES.filter((p) => {
    const words = p.name.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
    return (
      lower.includes(p.name.toLowerCase()) ||
      words.some((w) => lower.includes(w))
    );
  });

  if (directMatches.length > 0) {
    const place = directMatches[0];
    const today = getTodayDayName();
    const hours = place.openingHours?.[today] || 'Check listing for hours';

    if (/hour|open|close|timing|time/.test(lower)) {
      return {
        text: `**${place.name}** is currently **${place.openStatus}**.\n\n• **Today (${today}):** ${hours}\n• **Ideal time to visit:** ${place.idealTime}\n• **Address:** ${place.address}`,
        places: [place],
        followUps: [
          `What is ${place.name} best for?`,
          'Show other open places',
        ],
      };
    }

    return {
      text: `Here's what I found for **${place.name}**:\n\n${place.aiRecommendation}\n\n• **Best for:** ${place.bestFor}\n• **Budget:** ${place.budget}\n• **Today's hours:** ${hours}\n• **Highlights:** ${place.highlights.slice(0, 4).join(', ')}`,
      places: directMatches.slice(0, 2),
      followUps: [
        'Compare with other top spots',
        'Check weather for visiting',
      ],
    };
  }

  // 3. Weather / outdoor / insight query
  if (/weather|rain|temp|hot|cold|climate|forecast|insight/.test(lower)) {
    return {
      text: `**Weather in ${selectedCity}:** ${weather.temp} (${weather.condition}), feels like ${weather.feelsLike}, humidity ${weather.humidity}.\n\n**LocAI Tip:** ${weather.advice}\n\n**Local Insight:** ${insight.headline} ${insight.body}`,
      places: PLACES.filter((p) => p.category === 'Park' || p.category === 'Café').slice(0, 2),
      followUps: [
        'Best outdoor parks nearby',
        'Cozy cafés to chill at',
      ],
    };
  }

  // 4. Budget / cheap / free
  if (/budget|cheap|free|affordable|under 500|under ₹500|inexpensive|low cost/.test(lower)) {
    const affordable = PLACES.filter((p) => p.priceValue <= 2);
    return {
      text: `Here are the best budget-friendly spots (under ₹500):\n\n${affordable.map(formatPlaceHighlight).join('\n')}`,
      places: affordable,
      followUps: [
        'Best café for studying',
        'Top tourist places',
      ],
    };
  }

  // 5. Category / intent matching
  const categoryRules = [
    {
      pattern: /cafe|café|coffee|study|work|wifi|wi-fi|laptop|remote/,
      category: 'Café',
      intro: 'For coffee, studying, or remote work, here is my top pick:',
      followUps: ['Budget spots under ₹500', 'What are its opening hours?'],
    },
    {
      pattern: /food|eat|dinner|lunch|restaurant|dining|date|biryani|spice|meal/,
      category: 'Restaurant',
      intro: 'Looking for great food or a dinner spot? Check this out:',
      followUps: ['Any cafés for dessert?', 'Top-rated places nearby'],
    },
    {
      pattern: /park|walk|jog|nature|morning|bird|green|outdoor|trek/,
      category: 'Park',
      intro: 'For fresh air, morning walks, and nature:',
      followUps: ["What's the weather like?", 'Best tourist places'],
    },
    {
      pattern: /tourist|history|fort|palace|heritage|photo|sightseeing|visit|monument/,
      category: 'Tourist Place',
      intro: 'Great choice for sightseeing and local heritage:',
      followUps: ['Budget spots under ₹500', 'Where to eat nearby?'],
    },
    {
      pattern: /hotel|stay|resort|spa|staycation|room|luxury/,
      category: 'Hotel',
      intro: 'For a relaxing staycation or luxury experience:',
      followUps: ['Best dinner restaurants', 'Top-rated places nearby'],
    },
    {
      pattern: /shop|mall|shopping|movie|hangout|arcade|store/,
      category: 'Shopping',
      intro: 'For shopping, dining, and entertainment:',
      followUps: ['Cafés nearby', 'Budget spots under ₹500'],
    },
  ];

  for (const rule of categoryRules) {
    if (rule.pattern.test(lower)) {
      const matched = PLACES.filter((p) => p.category === rule.category);
      if (matched.length > 0) {
        return {
          text: `${rule.intro}\n\n${matched.map(formatPlaceHighlight).join('\n')}`,
          places: matched,
          followUps: rule.followUps,
        };
      }
    }
  }

  // 6. Open now / hours / best / top / recommend
  if (/open|hour|timing|best|top|popular|recommend|suggest|explore|plan/.test(lower)) {
    const topPlaces = [...PLACES]
      .sort((a, b) => b.recommendedScore - a.recommendedScore)
      .slice(0, 3);
    return {
      text: `Here are the top-rated places in **${selectedCity}** right now:\n\n${topPlaces.map(formatPlaceHighlight).join('\n')}`,
      places: topPlaces,
      followUps: [
        'Best cafés with Wi-Fi',
        'Budget spots under ₹500',
        "What's the weather like?",
      ],
    };
  }

  // 7. Keyword search across description, location, highlights, bestFor
  const keywordTokens = lower.split(/\s+/).filter((w) => w.length > 2);
  const fuzzyMatches = PLACES.filter((p) => {
    const haystack = [
      p.name,
      p.category,
      p.location,
      p.description,
      p.bestFor,
      p.aiTag,
      ...(p.highlights || []),
    ]
      .join(' ')
      .toLowerCase();
    return keywordTokens.some((tok) => haystack.includes(tok));
  });

  if (fuzzyMatches.length > 0) {
    const topFuzzy = fuzzyMatches.slice(0, 3);
    return {
      text: `I found ${topFuzzy.length} place${topFuzzy.length > 1 ? 's' : ''} matching your query:\n\n${topFuzzy.map(formatPlaceHighlight).join('\n')}`,
      places: topFuzzy,
      followUps: [
        'Top-rated places nearby',
        'Budget spots under ₹500',
      ],
    };
  }

  // 8. Helpful fallback
  const fallbackPlaces = PLACES.slice(0, 2);
  return {
    text: `I'm not sure I caught a specific place for "${text}", but here are a couple of popular picks around **${selectedCity}**:\n\n${fallbackPlaces.map(formatPlaceHighlight).join('\n')}\n\nYou can also ask me about cafés, restaurants, parks, tourist spots, opening hours, or weather!`,
    places: fallbackPlaces,
    followUps: [
      'Best cafés with Wi-Fi',
      'Where should I eat dinner?',
      "What's the weather like?",
    ],
  };
};

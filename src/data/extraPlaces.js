// Additional Hyderabad listings so every category has data.
// Built with defaults so they work with PlaceDetails / PlaceCard unchanged.
const IMG = {
  cafe: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80',
  food: 'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?auto=format&fit=crop&w=800&q=80',
};

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const allWeek = (h) => Object.fromEntries(DAYS.map((d) => [d, h]));

const mk = (p) => ({
  reviewCount: 300,
  priceValue: 1,
  isOpen: true,
  openStatus: p.isOpen === false ? 'Closed' : 'Open Now',
  idealTime: '10 AM – 6 PM',
  website: '',
  phone: '+91 98765 4' + String(1000 + p.id).slice(-4),
  recommendedScore: Math.round(p.rating * 18),
  highlights: [],
  images: [p.image],
  aiRecommendation: `LocAI recommends ${p.name} for ${p.bestFor.toLowerCase()} — strong ratings and a convenient location.`,
  reviewSummary: {
    summaryText: `Visitors rate ${p.name} highly overall. Most praise focuses on ${p.highlights?.[0]?.toLowerCase() || 'the experience'}.`,
    pros: (p.highlights || []).slice(0, 3),
    cons: ['Can get busy at peak hours'],
  },
  reviews: [
    {
      id: p.id * 100 + 1,
      name: 'Local Guide',
      avatar: '',
      rating: Math.round(p.rating),
      date: '1 week ago',
      text: `Good experience at ${p.name}. Would recommend for ${p.bestFor.toLowerCase()}.`,
      helpfulCount: 4,
    },
  ],
  ...p,
  priceRange: '₹'.repeat(p.priceValue ?? 1),
  openingHours: p.openingHours || allWeek(p.hours || '9:00 AM – 9:00 PM'),
  address: p.address || `${p.location}, Telangana`,
});

export const EXTRA_PLACES = [
  mk({ id: 7, name: 'Charminar', category: 'Tourist Place', rating: 4.7, reviewCount: 18200, distance: 6.2, location: 'Old City, Hyderabad', priceValue: 1, budget: '₹0–₹100', aiTag: 'Great ambience', bestFor: 'History & Street Food', description: 'The 16th-century monument and symbol of Hyderabad, surrounded by the Laad Bazaar bangle market and street food stalls.', highlights: ['Iconic Monument', 'Laad Bazaar', 'Street Food', 'Photography'], latitude: 17.3616, longitude: 78.4747, image: IMG.food, hours: '9:30 AM – 5:30 PM', idealTime: '9 AM – 11 AM' }),
  mk({ id: 8, name: 'Salar Jung Museum', category: 'Tourist Place', rating: 4.6, reviewCount: 9400, distance: 5.8, location: 'Darulshifa, Hyderabad', priceValue: 1, budget: '₹20–₹150', aiTag: 'Family friendly', bestFor: 'Art, History & Rainy Days', description: 'One of the largest one-man collections of antiques in the world, with galleries spanning Indian, Asian and European art.', highlights: ['Rare Artefacts', 'Air Conditioned', 'Guided Tours', 'Photography Restricted'], latitude: 17.3713, longitude: 78.4804, image: IMG.food, hours: '10:00 AM – 5:00 PM', idealTime: '11 AM – 2 PM' }),
  mk({ id: 9, name: 'Hussain Sagar Lake & Necklace Road', category: 'Tourist Place', rating: 4.5, reviewCount: 12100, distance: 3.1, location: 'Tank Bund, Hyderabad', priceValue: 1, budget: '₹0–₹300', aiTag: 'Perfect for dates', bestFor: 'Sunset Walks & Boating', description: 'A heart-shaped lake with the Buddha statue, a lakefront promenade on Necklace Road and evening boat rides.', highlights: ['Sunset Views', 'Boating', 'Buddha Statue', 'Food Stalls'], latitude: 17.4239, longitude: 78.4738, image: IMG.cafe, hours: '6:00 AM – 10:00 PM', idealTime: '5 PM – 8 PM' }),
  mk({ id: 10, name: 'Bawarchi Biryani House', category: 'Restaurant', rating: 4.4, reviewCount: 8800, distance: 2.6, location: 'RTC X Roads, Hyderabad', priceValue: 2, budget: '₹250–₹500', aiTag: 'Budget friendly', bestFor: 'Biryani Lovers & Groups', description: 'A busy local favourite for Hyderabadi dum biryani, kebabs and haleem in season.', highlights: ['Dum Biryani', 'Kebabs', 'Family Seating', 'Quick Service'], latitude: 17.4062, longitude: 78.4965, image: IMG.food, hours: '11:00 AM – 11:30 PM', idealTime: '1 PM – 3 PM' }),
  mk({ id: 11, name: 'Chutneys Veg Kitchen', category: 'Restaurant', rating: 4.3, reviewCount: 3100, distance: 1.9, location: 'Jubilee Hills, Hyderabad', priceValue: 1, budget: '₹150–₹350', aiTag: 'Budget friendly', bestFor: 'South Indian Breakfast', description: 'Pure-veg South Indian restaurant known for dosas, idlis and a wide range of chutneys.', highlights: ['Pure Veg', 'Dosas', 'Quick Service', 'Value for Money'], latitude: 17.4326, longitude: 78.4071, image: IMG.food, hours: '7:00 AM – 10:30 PM', idealTime: '8 AM – 10 AM' }),
  mk({ id: 12, name: 'Bookworm Café & Library', category: 'Café', rating: 4.5, reviewCount: 960, distance: 1.7, location: 'Madhapur, Hyderabad', priceValue: 2, budget: '₹150–₹400', aiTag: 'Great for studying', bestFor: 'Reading, Studying & Quiet Dates', description: 'A quiet book café with shelves of novels, comfortable corners and filter coffee under ₹200.', highlights: ['Book Library', 'Quiet Zone', 'Free Wi-Fi', 'Power Outlets'], latitude: 17.4486, longitude: 78.3908, image: IMG.cafe, hours: '9:00 AM – 10:00 PM', idealTime: '3 PM – 7 PM' }),
  mk({ id: 13, name: 'Terrace Brew Rooftop', category: 'Café', rating: 4.2, reviewCount: 1420, distance: 2.9, location: 'Hitech City, Hyderabad', priceValue: 3, budget: '₹400–₹900', aiTag: 'Perfect for dates', bestFor: 'Rooftop Evenings & Dates', description: 'Rooftop café with skyline views, live acoustic nights and specialty cold brews.', highlights: ['Rooftop Seating', 'Live Music', 'Cold Brew', 'Skyline View'], latitude: 17.4435, longitude: 78.3772, image: IMG.cafe, hours: '11:00 AM – 12:00 AM', idealTime: '6 PM – 9 PM' }),
  mk({ id: 14, name: 'Lumbini Family Park', category: 'Park', rating: 4.3, reviewCount: 2200, distance: 3.3, location: 'Lakdikapul, Hyderabad', priceValue: 1, budget: '₹0–₹100', aiTag: 'Family friendly', bestFor: 'Kids, Picnics & Evening Walks', description: 'Lakeside park with play areas, laser shows and walking paths — popular with families on weekends.', highlights: ['Play Area', 'Laser Show', 'Walking Track', 'Snack Stalls'], latitude: 17.4101, longitude: 78.4741, image: IMG.cafe, hours: '6:00 AM – 9:00 PM', idealTime: '5 PM – 8 PM' }),
  mk({ id: 15, name: 'Apollo Care Hospital', category: 'Hospital', rating: 4.5, reviewCount: 5400, distance: 2.2, location: 'Jubilee Hills, Hyderabad', priceValue: 3, budget: '₹500–₹3000', aiTag: 'Family friendly', bestFor: '24x7 Emergency & Specialists', description: 'Multi-speciality hospital with a 24x7 emergency department, pharmacy and ambulance service.', highlights: ['24x7 Emergency', 'Ambulance', 'In-house Pharmacy', 'ICU'], latitude: 17.4128, longitude: 78.4111, image: IMG.food, hours: 'Open 24 Hours', idealTime: 'Any time' }),
  mk({ id: 16, name: 'Care Community Clinic', category: 'Hospital', rating: 4.1, reviewCount: 640, distance: 0.9, location: 'Banjara Hills, Hyderabad', priceValue: 1, budget: '₹200–₹600', aiTag: 'Budget friendly', bestFor: 'General Check-ups', description: 'Neighbourhood clinic for general consultations, lab tests and vaccinations.', highlights: ['General Physician', 'Lab Tests', 'Vaccinations', 'Pharmacy'], latitude: 17.4132, longitude: 78.4368, image: IMG.food, hours: '8:00 AM – 9:00 PM', idealTime: 'Morning' }),
  mk({ id: 17, name: 'Birla Mandir', category: 'Temple', rating: 4.8, reviewCount: 14500, distance: 3.6, location: 'Naubat Pahad, Hyderabad', priceValue: 1, budget: '₹0–₹50', aiTag: 'Great ambience', bestFor: 'Peaceful Visits & City Views', description: 'White marble temple on a hill with panoramic views over Hussain Sagar and the city.', highlights: ['Marble Architecture', 'City Views', 'Free Entry', 'Peaceful'], latitude: 17.4062, longitude: 78.4691, image: IMG.cafe, hours: '7:00 AM – 12:00 PM, 3:00 PM – 9:00 PM', idealTime: '6 AM – 9 AM' }),
  mk({ id: 18, name: 'Indian Oil Fuel Station', category: 'Petrol Pump', rating: 4.0, reviewCount: 410, distance: 0.6, location: 'Road No. 12, Banjara Hills', priceValue: 1, budget: '₹100–₹2000', aiTag: 'Budget friendly', bestFor: 'Fuel, Air & Restrooms', description: 'Fuel station with free air, clean restrooms and a small convenience store.', highlights: ['Free Air', 'Restrooms', 'UPI Accepted', 'Open 24 Hours'], latitude: 17.4147, longitude: 78.4412, image: IMG.food, hours: 'Open 24 Hours', idealTime: 'Any time' }),
  mk({ id: 19, name: 'SBI ATM — Banjara Hills', category: 'ATM', rating: 3.9, reviewCount: 120, distance: 0.4, location: 'Banjara Hills, Hyderabad', priceValue: 1, budget: '₹0–₹0', aiTag: 'Budget friendly', bestFor: 'Cash Withdrawal', description: 'Air-conditioned ATM kiosk with cash deposit machine and a security guard.', highlights: ['24x7', 'Cash Deposit', 'Security Guard', 'Air Conditioned'], latitude: 17.4152, longitude: 78.4349, image: IMG.food, hours: 'Open 24 Hours', idealTime: 'Any time' }),
  mk({ id: 20, name: 'Lakeview Boutique Hotel', category: 'Hotel', rating: 4.3, reviewCount: 1180, distance: 2.4, location: 'Begumpet, Hyderabad', priceValue: 2, budget: '₹2500–₹4500', aiTag: 'Budget friendly', bestFor: 'Business & Short Stays', description: 'Comfortable boutique hotel with lake-facing rooms, breakfast included and airport shuttle.', highlights: ['Breakfast Included', 'Airport Shuttle', 'Free Wi-Fi', 'Lake View'], latitude: 17.4399, longitude: 78.4983, image: IMG.cafe, hours: 'Open 24 Hours', idealTime: 'Check-in 2 PM' }),
];

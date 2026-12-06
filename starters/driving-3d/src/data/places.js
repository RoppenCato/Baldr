// The kinds of places as the screen shows them: the word, the chip's words on the map, the colour of the icon and
// the ring, the icon, and `what`: a line shown on the map when the place is tapped. A kind of the map that is not
// here is not a place of the game. Pure data. Placeholders: the game's own words replace them.
export const PLACE_KINDS = {
  station: { name: 'Station', near: 'The station', color: '#3b82f6', icon: '🚆', what: 'The railway station.' },
  supermarket: { name: 'Shop', near: 'Shops', color: '#ef4444', icon: '🛒', what: 'A shop.' },
  food: { name: 'Restaurant', near: 'Food', color: '#f2a007', icon: '🍔', what: 'Something to eat.' },
  pharmacy: { name: 'Pharmacy', near: 'Pharmacy', color: '#22c55e', icon: '💊', what: 'A pharmacy.' },
  hotel: { name: 'Hotel', near: 'Hotels', color: '#14b8a6', icon: '🛏️', what: 'A hotel.' },
  fuel: { name: 'Petrol station', near: 'Petrol', color: '#ff8a1f', icon: '⛽', what: 'A petrol station.' },
  garage: { name: 'Garage', near: 'Garage', color: '#94a3b8', icon: '🔧', what: 'A garage.' },
  dealer: { name: 'Car dealer', near: 'Car dealer', color: '#ffd400', icon: '🚗', what: 'A car dealer.' },
  carwash: { name: 'Car wash', near: 'Car wash', color: '#38bdf8', icon: '🫧', what: 'A car wash.' },
  school: { name: 'School', near: 'Schools', color: '#a855f7', icon: '🏫', what: 'A school.' },
  civic: { name: 'Town office', near: 'Town office', color: '#64748b', icon: '🏛️', what: 'A public office.' },
  culture: { name: 'Culture', near: 'Culture', color: '#d946ef', icon: '🎭', what: 'A museum, a theatre or a library.' },
  hospital: { name: 'Hospital', near: 'Hospital', color: '#f43f5e', icon: '🏥', what: 'A hospital.' },
  // Where the delivery goes (its ring only).
  drop: { name: 'Delivery', near: 'Delivery', color: '#a78bfa', icon: '📦' },
};

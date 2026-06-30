const fs = require('fs');
const path = require('path');

const roteiroPath = path.join(__dirname, 'src', 'assets', 'roteiro.json');
const roteiro = JSON.parse(fs.readFileSync(roteiroPath, 'utf8'));

const hotelCoords = {
  'roma': {
    name: 'Hotel Napoleon',
    coords: [12.503916, 41.893808],
    obs: 'P.za Vittorio Emanuele II, 105, 00185 Roma RM'
  },
  'florença': {
    name: 'Hotel Delle Nazioni',
    coords: [11.245823, 43.777166],
    obs: 'Via Luigi Alamanni, 29, 50123 Firenze FI'
  },
  'veneza': {
    name: 'Hotel Antiche Figure',
    coords: [12.321996, 45.440279],
    obs: 'Fondamenta S. Simeon Piccolo, 687, 30135 Venezia VE'
  },
  'milão': {
    name: 'Hotel Iq Milano',
    coords: [9.201266, 45.484229],
    obs: 'Central Station area'
  },
  'st.moritz': {
    name: 'Hotel San Gian St Moritz',
    coords: [9.834476, 46.484692],
    obs: 'St. Moritz'
  },
  'zurich': {
    name: 'Hotel Marta',
    coords: [8.544597, 47.375929],
    obs: 'Niederdorf'
  }
};

let hotelsFound = {
  'roma': false,
  'florença': false,
  'veneza': false,
  'milão': false,
  'st.moritz': false,
  'zurich': false
};

// 1. Update existing hotel events
for (let i = 0; i < roteiro.length; i++) {
  const event = roteiro[i];
  if (event.type === 'hotel') {
    const cityKey = Object.keys(hotelCoords).find(k => event.city.toLowerCase().includes(k));
    if (cityKey) {
      event.coords = hotelCoords[cityKey].coords;
      event.attraction = `Hotel (${hotelCoords[cityKey].name})`;
      event.obs = hotelCoords[cityKey].obs;
      hotelsFound[cityKey] = true;
    }
  }
}

// 2. Add missing hotels to the beginning of the respective city's first day
for (const [cityKey, found] of Object.entries(hotelsFound)) {
  if (!found) {
    // Find first day of this city
    const firstEventOfCityIndex = roteiro.findIndex(e => e.city.toLowerCase().includes(cityKey));
    if (firstEventOfCityIndex !== -1) {
      const firstEvent = roteiro[firstEventOfCityIndex];
      const newHotelEvent = {
        city: firstEvent.city,
        date: firstEvent.date,
        time: "08:00",
        attraction: `Hotel (${hotelCoords[cityKey].name})`,
        obs: hotelCoords[cityKey].obs,
        coords: hotelCoords[cityKey].coords,
        type: "hotel"
      };
      // Insert the hotel event
      roteiro.splice(firstEventOfCityIndex, 0, newHotelEvent);
    }
  }
}

fs.writeFileSync(roteiroPath, JSON.stringify(roteiro, null, 2), 'utf8');
console.log('Roteiro updated successfully!');

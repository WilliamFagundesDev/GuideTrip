<script setup>
import { onMounted, watch, ref, computed } from 'vue'
import maplibregl from 'maplibre-gl'
import { placesDb } from '../utils/places.js'

const props = defineProps({
  events: {
    type: Array,
    required: true
  },
  selectedDay: {
    type: String,
    default: ''
  },
  activeEvent: {
    type: Object,
    default: null
  },
  simulatedLocation: {
    type: Array,
    default: () => [12.5041, 41.8955] // Default near Termini/Napoleon Hotel
  },
  activeSearchType: {
    type: String,
    default: '' // 'restaurants', 'markets', or ''
  }
})

const emit = defineEmits(['select-event'])

const mapContainer = ref(null)
let map = null
let markers = []

// Coordinates of key cities for zooming
const cityCoords = {
  'roma': [12.4964, 41.9028],
  'florença': [11.2560, 43.7731],
  'veneza': [12.3397, 45.4345],
  'milão': [9.1919, 45.4641],
  'st.moritz': [9.8355, 46.4908],
  'zurich': [8.5417, 47.3769],
  'lucerna': [8.3089, 47.0502]
}

// Compute active city name
const currentCityName = computed(() => {
  const dayEvt = props.events.find(e => e.date === props.selectedDay)
  return dayEvt ? dayEvt.city : 'Roma'
})

onMounted(() => {
  // Initialize MapLibre
  map = new maplibregl.Map({
    container: mapContainer.value,
    style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
    center: props.simulatedLocation,
    zoom: 14,
    pitch: 45, // Tilted view for 3D buildings
    bearing: -17
  })

  map.on('load', () => {
    // Add 3D buildings layer if building source is available
    const layers = map.getStyle().layers
    let labelLayerId
    for (let i = 0; i < layers.length; i++) {
      if (layers[i].type === 'symbol' && layers[i].layout && layers[i].layout['text-field']) {
        labelLayerId = layers[i].id
        break
      }
    }

    // CartoDB GL maps contain 'openmaptiles' vector source
    if (map.getSource('openmaptiles')) {
      map.addLayer({
        'id': '3d-buildings',
        'source': 'openmaptiles',
        'source-layer': 'building',
        'type': 'fill-extrusion',
        'minzoom': 13,
        'paint': {
          'fill-extrusion-color': [
            'interpolate',
            ['linear'],
            ['get', 'render_height'],
            0, '#0f172a',
            20, '#00f0ff',
            50, '#9d4edd',
            100, '#ff007f'
          ],
          'fill-extrusion-height': ['get', 'render_height'],
          'fill-extrusion-base': ['get', 'render_min_height'],
          'fill-extrusion-opacity': 0.75
        }
      }, labelLayerId)
    }

    // Add Simulated Position Layer
    map.addSource('user-location', {
      type: 'geojson',
      data: {
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: props.simulatedLocation
        }
      }
    })

    // Glowing blue ring for current location
    map.addLayer({
      id: 'user-location-glow',
      source: 'user-location',
      type: 'circle',
      paint: {
        'circle-radius': 15,
        'circle-color': '#00f0ff',
        'circle-opacity': 0.3,
        'circle-stroke-width': 2,
        'circle-stroke-color': '#00f0ff'
      }
    })

    map.addLayer({
      id: 'user-location-point',
      source: 'user-location',
      type: 'circle',
      paint: {
        'circle-radius': 6,
        'circle-color': '#ffffff',
        'circle-stroke-width': 3,
        'circle-stroke-color': '#00f0ff'
      }
    })

    // Pulse the glowing ring
    let expanding = true
    let radius = 10
    setInterval(() => {
      if (!map || !map.getLayer('user-location-glow')) return
      if (expanding) {
        radius += 0.4
        if (radius >= 20) expanding = false
      } else {
        radius -= 0.4
        if (radius <= 10) expanding = true
      }
      map.setPaintProperty('user-location-glow', 'circle-radius', radius)
      map.setPaintProperty('user-location-glow', 'circle-opacity', 0.5 - (radius - 10) / 20)
    }, 40)

    // Render Markers
    updateMarkers()
  })

  // Add navigation controls (zoom, compass)
  map.addControl(new maplibregl.NavigationControl(), 'bottom-right')
})

// Recenter Map on User location
function recenterOnUser() {
  if (!map || !props.simulatedLocation) return
  flyToCoords(props.simulatedLocation, 16, 45)
}

// Clear old markers and add new ones
function updateMarkers() {
  if (!map) return

  // Remove existing markers
  markers.forEach(m => m.remove())
  markers = []

  // Add hotels and train stations as permanent highlighted markers for active city (uniques)
  const activeCity = currentCityName.value.toLowerCase()
  const rawPermanent = props.events.filter(e => 
    (e.type === 'hotel' || e.type === 'train_station') && 
    e.city.toLowerCase().includes(activeCity.split(' ')[0].replace('>', '').trim())
  )
  
  const permanentEvents = []
  rawPermanent.forEach(e => {
    if (!permanentEvents.some(p => p.attraction === e.attraction)) {
      permanentEvents.push(e)
    }
  })

  // Filter current day events to show attractions, hotels, and train stations on the map
  const currentDayEvents = props.events.filter(e => 
    e.date === props.selectedDay && 
    (e.type === 'attraction' || e.type === 'train_station' || e.type === 'hotel')
  )
  
  // Find search places (restaurants / markets) for the active city
  let searchPlaces = []
  if (props.activeSearchType) {
    let cityKey = 'Roma'
    const activeCityName = currentCityName.value.toLowerCase()
    if (activeCityName.includes('roma')) cityKey = 'Roma'
    else if (activeCityName.includes('florença') || activeCityName.includes('firenze')) cityKey = 'Florença'
    else if (activeCityName.includes('veneza') || activeCityName.includes('venezia')) cityKey = 'Veneza'
    else if (activeCityName.includes('milão') || activeCityName.includes('milano')) cityKey = 'Milão'
    else if (activeCityName.includes('st.moritz') || activeCityName.includes('st. moritz')) cityKey = 'St. Moritz'
    else if (activeCityName.includes('zurich') || activeCityName.includes('zurique')) cityKey = 'Zurich'

    const list = placesDb[cityKey]?.[props.activeSearchType] || []
    searchPlaces = list.map(p => ({
      ...p,
      attraction: p.name,
      obs: p.desc,
      type: props.activeSearchType === 'restaurants' ? 'food' : 'market'
    }))
  }

  // Combine all markers to render
  const toRender = [...permanentEvents]
  
  // Add day events
  currentDayEvents.forEach(e => {
    if (!toRender.some(p => p.attraction === e.attraction && p.date === e.date)) {
      toRender.push(e)
    }
  })

  // Add search markers
  searchPlaces.forEach(p => {
    if (!toRender.some(tr => tr.attraction === p.attraction)) {
      toRender.push(p)
    }
  })

  // ALWAYS render props.activeEvent if it exists and has coordinates, to stay pinned when search panel is closed
  if (props.activeEvent && props.activeEvent.coords) {
    if (!toRender.some(tr => tr.attraction === props.activeEvent.attraction)) {
      toRender.push(props.activeEvent)
    }
  }

  // Add search markers
  searchPlaces.forEach(p => {
    if (!toRender.some(tr => tr.attraction === p.attraction)) {
      toRender.push(p)
    }
  })

  // Draw markers
  toRender.forEach(event => {
    if (!event.coords || event.coords.length < 2) return

    const el = document.createElement('div')
    el.className = 'custom-marker'
    // Explicit inline dimensions to ensure MapLibre calculates the correct anchor translation offset instantly
    el.style.width = '44px'
    el.style.height = '44px'
    
    let color = 'var(--neon-cyan)'
    let iconSvg = ''

    if (event.type === 'hotel') {
      color = 'var(--neon-pink)'
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="marker-svg"><path d="M2 22v-3a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v3"/><path d="M4 17V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12"/><path d="M7 9h10"/><path d="M7 13h10"/></svg>`
      el.classList.add('marker-hotel')
    } else if (event.type === 'train_station') {
      color = 'var(--neon-orange)'
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="marker-svg"><rect width="16" height="16" x="4" y="2" rx="2"/><path d="M4 14h16"/><path d="m8 18-2 3"/><path d="m16 18 2 3"/><path d="M12 11h.01"/></svg>`
      el.classList.add('marker-train')
    } else if (event.type === 'food') {
      color = 'var(--neon-green)'
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="marker-svg"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Z"/><path d="M19 15v7"/></svg>`
      el.classList.add('marker-food')
    } else if (event.type === 'market') {
      color = 'var(--neon-orange)'
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="marker-svg"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>`
      el.classList.add('marker-market')
    } else {
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="marker-svg"><circle cx="12" cy="10" r="3"/><path d="M12 21.7C17.3 17 20 13 20 10a8 8 0 1 0-16 0c0 3 2.7 7 8 11.7z"/></svg>`
      el.classList.add('marker-attraction')
    }

    el.innerHTML = `
      <div class="marker-icon" style="background: rgba(13, 17, 30, 0.85); border: 2px solid ${color}; box-shadow: 0 0 10px ${color}">
        ${iconSvg}
      </div>
      <div class="marker-pulse" style="border: 2px solid ${color}"></div>
    `

    el.addEventListener('click', () => {
      emit('select-event', event)
      flyToCoords(event.coords, 16, 60)
    })

    // Create a beautiful high-tech glassmorphism popup for MapLibre
    const typeLabel = event.type ? event.type.toUpperCase().replace('_', ' ') : 'ATRAÇÃO'
    const title = event.attraction || event.name || 'Ponto de Interesse'
    const description = event.obs || event.desc || 'Sem observações adicionais.'
    const timeHtml = event.time ? `<div class="popup-time">Horário: ${event.time}</div>` : ''

    const popup = new maplibregl.Popup({
      offset: 30,
      closeButton: true,
      closeOnClick: true,
      className: 'custom-map-popup'
    }).setHTML(`
      <div class="map-popup-content">
        <span class="popup-badge" style="background: rgba(13, 17, 30, 0.6); color: ${color}; border: 1px solid ${color}40">${typeLabel}</span>
        <h3>${title}</h3>
        <p>${description}</p>
        ${timeHtml}
      </div>
    `)

    const marker = new maplibregl.Marker({
      element: el,
      anchor: 'bottom'
    })
      .setLngLat(event.coords)
      .setPopup(popup) // Bind popup to marker
      .addTo(map)

    markers.push(marker)
  })
}

function flyToCoords(coords, zoom = 15, pitch = 45) {
  if (!map) return
  map.flyTo({
    center: coords,
    zoom: zoom,
    pitch: pitch,
    bearing: Math.random() * 30 - 15,
    speed: 1.2,
    curve: 1.4,
    essential: true
  })
}

// Watch selected day
watch(() => props.selectedDay, (newDay) => {
  if (!newDay || !map) return
  updateMarkers()

  const dayEvents = props.events.filter(e => e.date === newDay && e.coords)
  if (dayEvents.length > 0) {
    const firstEvent = dayEvents[0]
    flyToCoords(firstEvent.coords, 14, 45)
  } else {
    const activeCity = currentCityName.value.toLowerCase()
    if (activeCity && cityCoords[activeCity]) {
      flyToCoords(cityCoords[activeCity], 13, 40)
    }
  }
})

// Watch activeEvent to center
watch(() => props.activeEvent, (newEvent) => {
  if (!newEvent || !newEvent.coords || !map) return
  flyToCoords(newEvent.coords, 16, 60)
  updateMarkers() // Trigger marker update to ensure activeEvent is drawn/pinned
})

// Watch activeSearchType to display restaurants/markets on the map and center
watch(() => props.activeSearchType, (newVal) => {
  updateMarkers()
  if (newVal && props.simulatedLocation) {
    // Zoom and pan to current hotel coordinates to show all search results
    flyToCoords(props.simulatedLocation, 15, 45)
  }
})

// Watch user location
watch(() => props.simulatedLocation, (newLoc) => {
  if (!map || !newLoc) return
  const src = map.getSource('user-location')
  if (src) {
    src.setData({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: newLoc
      }
    })
    
    if (!props.activeEvent) {
      map.easeTo({ center: newLoc })
    }
  }
})
</script>

<template>
  <div class="map-wrapper">
    <div ref="mapContainer" class="map-container"></div>
    
    <!-- Geolocation Recenter Button -->
    <button 
      @click="recenterOnUser" 
      class="recenter-btn glass-panel border-glow-cyan" 
      title="Recentrar em Mim"
    >
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="recenter-icon"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/></svg>
    </button>
  </div>
</template>

<style>
.map-wrapper {
  position: absolute;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 1;
}

.map-container {
  width: 100%;
  height: 100%;
  position: relative; /* REQUIRED for MapLibre markers absolute positioning to align with map coordinates */
}

/* Recenter Button Style */
.recenter-btn {
  position: absolute;
  bottom: 90px;
  right: 10px;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  z-index: 10;
  cursor: pointer;
  background: rgba(13, 17, 30, 0.85);
  color: var(--neon-cyan);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  border: 1px solid var(--panel-border);
  transition: all 0.2s ease-in-out;
}

.recenter-btn:hover {
  border-color: var(--neon-cyan);
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.4), 0 4px 15px rgba(0, 0, 0, 0.3);
}

.recenter-icon {
  width: 20px;
  height: 20px;
}

/* Force MapLibre wrapper and custom marker to absolute positioning to prevent block stacking */
.maplibregl-marker {
  position: absolute !important;
  will-change: transform;
}

.custom-marker {
  position: absolute !important;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.marker-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
  transition: all 0.2s ease-in-out;
  color: #fff;
}

.marker-icon svg {
  width: 18px;
  height: 18px;
  stroke-width: 2px;
}

.custom-marker:hover .marker-icon {
  transform: scale(1.2);
}

.marker-pulse {
  position: absolute;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  z-index: 1;
  opacity: 0;
  animation: markerGlow 1.8s infinite ease-out;
}

@keyframes markerGlow {
  0% {
    transform: scale(0.6);
    opacity: 0.8;
  }
  100% {
    transform: scale(1.6);
    opacity: 0;
  }
}

/* MapLibre Controls Styling overrides */
.maplibregl-ctrl-group {
  background: rgba(13, 17, 30, 0.8) !important;
  backdrop-filter: blur(8px) !important;
  -webkit-backdrop-filter: blur(8px) !important;
  border: 1px solid rgba(0, 240, 255, 0.2) !important;
  border-radius: 8px !important;
}

.maplibregl-ctrl-group button {
  color: #00f0ff !important;
}

.maplibregl-ctrl-group button span {
  filter: invert(1) hue-rotate(180deg) !important;
}

.maplibregl-ctrl-bottom-left {
  display: none !important;
}

@media (max-width: 767px) {
  .recenter-btn {
    bottom: 80px;
    right: 16px;
    top: auto;
  }

  .maplibregl-ctrl-bottom-right {
    bottom: 16px !important;
    right: 16px !important;
    top: auto !important;
  }

  /* Dynamically push map controls and recenter button above bottom panel on mobile */
  .panel-active .recenter-btn {
    bottom: calc(50vh + 80px) !important;
  }

  .panel-active .maplibregl-ctrl-bottom-right {
    bottom: calc(50vh + 16px) !important;
  }
}

/* High-tech glassmorphism popups */
.custom-map-popup .maplibregl-popup-content {
  background: rgba(13, 17, 30, 0.95) !important;
  backdrop-filter: blur(12px) saturate(180%) !important;
  -webkit-backdrop-filter: blur(12px) saturate(180%) !important;
  border: 1px solid rgba(0, 240, 255, 0.3) !important;
  border-radius: 14px !important;
  color: #fff !important;
  padding: 16px !important;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5), 0 0 12px rgba(0, 240, 255, 0.15) !important;
  font-family: 'Outfit', sans-serif !important;
  max-width: 250px;
}

.custom-map-popup .maplibregl-popup-anchor-top .maplibregl-popup-tip {
  border-bottom-color: rgba(0, 240, 255, 0.3) !important;
}
.custom-map-popup .maplibregl-popup-anchor-bottom .maplibregl-popup-tip {
  border-top-color: rgba(0, 240, 255, 0.3) !important;
}
.custom-map-popup .maplibregl-popup-anchor-left .maplibregl-popup-tip {
  border-right-color: rgba(0, 240, 255, 0.3) !important;
}
.custom-map-popup .maplibregl-popup-anchor-right .maplibregl-popup-tip {
  border-left-color: rgba(0, 240, 255, 0.3) !important;
}

.map-popup-content h3 {
  font-size: 0.95rem;
  font-weight: 700;
  margin: 8px 0 4px 0;
  color: #fff;
  letter-spacing: 0.2px;
}

.map-popup-content p {
  font-size: 0.78rem;
  color: #8e9bb0;
  line-height: 1.4;
  margin: 0;
}

.popup-badge {
  display: inline-block;
  font-size: 0.58rem;
  font-weight: 800;
  padding: 2px 6px;
  border-radius: 4px;
  letter-spacing: 0.5px;
}

.popup-time {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--neon-purple);
  margin-top: 8px;
  text-shadow: 0 0 5px rgba(157, 78, 221, 0.3);
}

.custom-map-popup .maplibregl-popup-close-button {
  color: #8e9bb0 !important;
  font-size: 1.1rem !important;
  padding: 4px 8px !important;
  top: 4px !important;
  right: 4px !important;
}
.custom-map-popup .maplibregl-popup-close-button:hover {
  color: #fff !important;
  background: transparent !important;
}
</style>

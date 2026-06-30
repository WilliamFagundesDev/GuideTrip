<script setup>
import { ref, watch, computed, onMounted } from 'vue'
import MapContainer from './components/MapContainer.vue'
import SidebarMenu from './components/SidebarMenu.vue'
import ItineraryPanel from './components/ItineraryPanel.vue'
import PlacesSearch from './components/PlacesSearch.vue'
import DocumentVault from './components/DocumentVault.vue'
import ARSimulator from './components/ARSimulator.vue'

// Import parsed itinerary JSON
import itineraryData from './assets/roteiro.json'

// State variables
const events = ref(itineraryData)
const selectedDay = ref(itineraryData[0]?.date || '')
const activePanel = ref('') // 'itinerary', 'restaurants', 'markets', 'vault', 'ar'
const activeEvent = ref(null)
const defaultVaultCategory = ref('')

// Default hotel locations per city to mock simulated user location as fallback
const hotelCoords = {
  'roma': [12.503916, 41.893808],
  'florença': [11.245823, 43.777166],
  'veneza': [12.321996, 45.440279],
  'milão': [9.201266, 45.484229],
  'st.moritz': [9.834476, 46.484692],
  'zurich': [8.544597, 47.375929],
  'zurique': [8.544597, 47.375929],
  'pisa': [10.3966, 43.7228]
}

// Current location (starts in Rome at Napoleon Hotel or user real geolocation)
const simulatedLocation = ref([12.503916, 41.893808])
const realLocationActive = ref(false)

// Get current active city based on selected day
const currentCity = computed(() => {
  const dayEvt = events.value.find(e => e.date === selectedDay.value)
  return dayEvt ? dayEvt.city : 'Roma'
})

// Derive activeSearchType from activePanel state to plot pins
const activeSearchType = computed(() => {
  if (activePanel.value === 'restaurants') return 'restaurants'
  if (activePanel.value === 'markets') return 'markets'
  return ''
})

// Auto-update simulated user location when city changes (only if real GPS is not active)
watch(selectedDay, (newDay) => {
  if (realLocationActive.value) return // Don't override with hotel if user real GPS is active!

  const dayEvt = events.value.find(e => e.date === newDay)
  if (dayEvt) {
    const cityLower = dayEvt.city.toLowerCase()
    // Find matching hotel coordinates
    for (const [key, coords] of Object.entries(hotelCoords)) {
      if (cityLower.includes(key)) {
        simulatedLocation.value = coords
        break
      }
    }
  }
  // Reset active event when day changes
  activeEvent.value = null
})

// Watch real device geolocation
onMounted(() => {
  if (navigator.geolocation) {
    navigator.geolocation.watchPosition(
      (position) => {
        const { longitude, latitude } = position.coords
        simulatedLocation.value = [longitude, latitude]
        realLocationActive.value = true
        console.log("Real Geolocation tracking active: ", simulatedLocation.value)
      },
      (error) => {
        console.warn("Real Geolocation unavailable, using hotel fallbacks: ", error.message)
        realLocationActive.value = false
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 10000 }
    )
  }
})

function handleSelectEvent(event) {
  activeEvent.value = event
}

function handleSelectPlace(place) {
  activeEvent.value = place
  activePanel.value = '' // Close places search panel to pin it on map
}

function handleOpenVault(category) {
  defaultVaultCategory.value = category
  activePanel.value = 'vault'
}
</script>

<template>
  <div class="app-container">
    <!-- Fullscreen 3D Map (Backdrop) -->
    <MapContainer
      :events="events"
      :selectedDay="selectedDay"
      :activeEvent="activeEvent"
      :simulatedLocation="simulatedLocation"
      :activeSearchType="activeSearchType"
      :isPanelActive="!!activePanel && activePanel !== 'ar'"
      @select-event="handleSelectEvent"
    />

    <!-- Sidebar navigation drawer -->
    <SidebarMenu v-model:activePanel="activePanel" />

    <!-- Overlay Panels (Transitions) -->
    <Transition name="slide">
      <ItineraryPanel
        v-if="activePanel === 'itinerary'"
        :events="events"
        v-model:selectedDay="selectedDay"
        :activeEvent="activeEvent"
        @select-event="handleSelectEvent"
        @open-vault="handleOpenVault"
        @close="activePanel = ''"
      />
    </Transition>

    <Transition name="slide">
      <PlacesSearch
        v-if="activePanel === 'restaurants'"
        type="restaurants"
        :currentCity="currentCity"
        @close="activePanel = ''"
        @select-place="handleSelectPlace"
      />
    </Transition>

    <Transition name="slide">
      <PlacesSearch
        v-if="activePanel === 'markets'"
        type="markets"
        :currentCity="currentCity"
        @close="activePanel = ''"
        @select-place="handleSelectPlace"
      />
    </Transition>

    <Transition name="slide">
      <DocumentVault
        v-if="activePanel === 'vault'"
        :defaultCategory="defaultVaultCategory"
        @close="activePanel = ''; defaultVaultCategory = ''"
      />
    </Transition>

    <!-- Fullscreen AR Simulator Screen Overlay -->
    <ARSimulator
      v-if="activePanel === 'ar'"
      :targetPlace="activeEvent"
      @close="activePanel = ''"
    />

    <!-- HUD Overlay for general travel metrics -->
    <div class="travel-hud-bar glass-panel border-glow-cyan" v-if="activePanel !== 'ar'">
      <div class="hud-item city">
        <span class="hud-label">CIDADE</span>
        <span class="hud-val text-glow-cyan">{{ currentCity }}</span>
      </div>
      <div class="hud-item pos">
        <span class="hud-label">GPS STATUS</span>
        <span class="hud-val" :style="{ color: realLocationActive ? 'var(--neon-green)' : 'var(--neon-cyan)' }">
          {{ realLocationActive ? 'REAL TIME GPS' : 'SIMULADO' }}
        </span>
      </div>
      <div class="hud-item date">
        <span class="hud-label">DIA ATIVO</span>
        <span class="hud-val text-glow-purple">
          {{ selectedDay.split('-')[2] }}/{{ selectedDay.split('-')[1] }}
        </span>
      </div>
    </div>
  </div>
</template>

<style>
/* CSS Reset override & General styling */
.app-container {
  width: 100vw;
  height: 100vh;
  position: relative;
  overflow: hidden;
  background-color: var(--bg-dark);
}

/* Floating Travel HUD bar at the top of the page */
.travel-hud-bar {
  position: fixed;
  top: 16px;
  left: 80px; /* Offset trigger button */
  right: 16px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: 0 16px;
  border-radius: 12px;
  z-index: 90;
  background: rgba(13, 17, 30, 0.85);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

.hud-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.hud-label {
  font-size: 0.6rem;
  font-weight: 800;
  color: var(--text-muted);
  letter-spacing: 1px;
}

.hud-val {
  font-size: 0.8rem;
  font-weight: 800;
  color: #fff;
  letter-spacing: 0.5px;
}

/* Slide transition for side panels */
.slide-enter-active,
.slide-leave-active {
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.slide-enter-from,
.slide-leave-to {
  transform: translateX(380px);
  opacity: 0;
}

@media (max-width: 767px) {
  .travel-hud-bar {
    left: 80px;
    height: 48px;
  }

  .slide-enter-from,
  .slide-leave-to {
    transform: translateY(100%);
    opacity: 0;
  }
}
</style>

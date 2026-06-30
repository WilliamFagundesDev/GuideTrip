<script setup>
import { computed } from 'vue'

const props = defineProps({
  type: {
    type: String,
    required: true // 'restaurants' or 'markets'
  },
  currentCity: {
    type: String,
    default: 'Roma'
  }
})

const emit = defineEmits(['close', 'select-place'])

import { placesDb } from '../utils/places.js'

const currentList = computed(() => {
  // Normalize city name to match DB key
  let cityKey = 'Roma'
  const normalized = props.currentCity.toLowerCase()
  if (normalized.includes('roma')) cityKey = 'Roma'
  else if (normalized.includes('florença') || normalized.includes('firenze')) cityKey = 'Florença'
  else if (normalized.includes('veneza') || normalized.includes('venezia')) cityKey = 'Veneza'
  else if (normalized.includes('milão') || normalized.includes('milano')) cityKey = 'Milão'

  return placesDb[cityKey]?.[props.type] || []
})

function selectPlace(place) {
  emit('select-place', {
    attraction: place.name,
    coords: place.coords,
    obs: place.desc,
    city: props.currentCity,
    type: props.type === 'restaurants' ? 'food' : 'market'
  })
}
</script>

<template>
  <div class="places-panel glass-panel anim-slide-right">
    <!-- Panel Header -->
    <div class="panel-header">
      <div class="close-btn" @click="emit('close')">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
      </div>
      <div 
        class="places-badge border-glow-cyan"
        :style="{ 
          color: type === 'restaurants' ? 'var(--neon-green)' : 'var(--neon-orange)',
          borderColor: type === 'restaurants' ? 'rgba(57, 255, 20, 0.3)' : 'rgba(255, 159, 28, 0.3)',
          background: type === 'restaurants' ? 'rgba(57, 255, 20, 0.05)' : 'rgba(255, 159, 28, 0.05)'
        }"
      >
        {{ type === 'restaurants' ? 'RESTAURANTES' : 'MERCADOS' }}
      </div>
      <h2>Próximos em {{ currentCity }}</h2>
      <p>Locais próximos à sua rota em destaque</p>
    </div>

    <!-- Places List -->
    <div class="places-content">
      <div v-if="currentList.length === 0" class="empty-state">
        <p>Nenhum local mapeado nesta cidade no momento.</p>
      </div>

      <div v-else class="places-list">
        <div
          v-for="(place, idx) in currentList"
          :key="idx"
          @click="selectPlace(place)"
          class="place-item-card"
        >
          <div class="place-meta">
            <span class="place-distance">{{ place.dist }}</span>
            <span v-if="place.rating" class="place-rating">{{ place.rating }}</span>
            <span v-if="place.type" class="place-type-label">{{ place.type }}</span>
          </div>

          <h3>{{ place.name }}</h3>
          <p>{{ place.desc }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.places-panel {
  position: fixed;
  top: 80px;
  right: 16px;
  width: 360px;
  max-height: calc(100vh - 110px);
  z-index: 100;
  display: flex;
  flex-direction: column;
  padding: 20px;
}

.panel-header {
  margin-bottom: 20px;
  position: relative;
}

.close-btn {
  position: absolute;
  top: 0;
  right: 0;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s ease;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
}

.close-btn svg {
  width: 14px;
  height: 14px;
}

.places-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.72rem;
  font-weight: 800;
  text-transform: uppercase;
  margin-bottom: 8px;
}

.panel-header h2 {
  font-size: 1.3rem;
  font-weight: 800;
  color: #fff;
  letter-spacing: 0.5px;
}

.panel-header p {
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.places-content {
  flex: 1;
  overflow-y: auto;
}

.places-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.place-item-card {
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 14px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.place-item-card:hover {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.12);
  transform: translateY(-2px);
}

.place-meta {
  display: flex;
  gap: 8px;
  margin-bottom: 6px;
  align-items: center;
}

.place-distance {
  font-size: 0.72rem;
  font-weight: 800;
  color: var(--neon-cyan);
  background: rgba(0, 240, 255, 0.08);
  padding: 2px 6px;
  border-radius: 4px;
}

.place-rating {
  font-size: 0.72rem;
  font-weight: 800;
  color: var(--neon-green);
  background: rgba(57, 255, 20, 0.08);
  padding: 2px 6px;
  border-radius: 4px;
}

.place-type-label {
  font-size: 0.72rem;
  font-weight: 800;
  color: var(--neon-orange);
  background: rgba(255, 159, 28, 0.08);
  padding: 2px 6px;
  border-radius: 4px;
}

.place-item-card h3 {
  font-size: 0.95rem;
  font-weight: 700;
  color: #fff;
  line-height: 1.3;
}

.place-item-card p {
  font-size: 0.78rem;
  color: var(--text-secondary);
  margin-top: 4px;
  line-height: 1.4;
}

.route-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  margin-top: 10px;
  padding: 8px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #fff;
  font-family: var(--font-family);
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}

.place-item-card:hover .route-btn {
  background: rgba(0, 240, 255, 0.1);
  border-color: var(--neon-cyan);
  color: var(--neon-cyan);
}

.route-btn:hover {
  background: var(--neon-cyan) !important;
  color: #000 !important;
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.4);
}

.btn-icon {
  width: 12px;
  height: 12px;
}

.empty-state {
  text-align: center;
  color: var(--text-muted);
  padding: 40px 0;
}

@media (max-width: 767px) {
  .places-panel {
    top: auto;
    bottom: 16px;
    right: 16px;
    left: 16px;
    width: auto;
    max-height: 50vh;
  }
}
</style>

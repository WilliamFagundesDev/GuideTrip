<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  events: {
    type: Array,
    required: true
  },
  selectedDay: {
    type: String,
    required: true
  },
  activeEvent: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:selectedDay', 'select-event', 'toggle-route', 'open-vault', 'close'])

// Extract unique days from events list
const uniqueDays = computed(() => {
  const daysMap = {}
  props.events.forEach(e => {
    if (e.date && !daysMap[e.date]) {
      // Find city for this date
      daysMap[e.date] = {
        date: e.date,
        city: e.city,
        formattedDate: formatDate(e.date)
      }
    }
  })
  return Object.values(daysMap).sort((a, b) => a.date.localeCompare(b.date))
})

// Current day events (excluding food type)
const dayEvents = computed(() => {
  return props.events.filter(e => e.date === props.selectedDay && e.type !== 'food')
})

// Current day meal alerts (lunch, dinner, snacks)
const mealEvents = computed(() => {
  return props.events.filter(e => e.date === props.selectedDay && e.type === 'food')
})

const activeCity = computed(() => {
  if (dayEvents.value.length > 0) {
    return dayEvents.value[0].city
  }
  return 'Itália'
})

function formatDate(dateStr) {
  const parts = dateStr.split('-')
  if (parts.length < 3) return dateStr
  // Output format: "DD/MM"
  return `${parts[2]}/${parts[1]}`
}

function selectDay(date) {
  emit('update:selectedDay', date)
}

function focusEvent(event, enableRoute = false) {
  emit('select-event', event)
  if (enableRoute) {
    emit('toggle-route', true)
  }
}

// Check if there is tickets for this event
function hasTicket(event) {
  const text = `${event.attraction} ${event.obs}`.toLowerCase()
  return text.includes('ingresso') || text.includes('passagem') || text.includes('reserva') || text.includes('hotel') || text.includes('bilhete')
}

// Map category folders to help open them directly in the vault
function getTicketCategory(event) {
  const text = `${event.attraction} ${event.obs}`.toLowerCase()
  if (event.type === 'hotel') return 'Hospedagem'
  if (text.includes('passagem') && (text.includes('aéreo') || text.includes('voo'))) return 'Aereo'
  if (text.includes('passagem') && text.includes('trem')) return 'Trem'
  if (text.includes('ingresso')) return 'Passeios'
  if (text.includes('seguro')) return 'Seguro'
  return 'Passeios' // Fallback
}
</script>

<template>
  <div class="itinerary-panel glass-panel anim-slide-right">
    <!-- Panel Header -->
    <div class="panel-header">
      <div class="close-btn" @click="emit('close')">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
      </div>
      <div class="city-badge border-glow-cyan">{{ activeCity }}</div>
      <h2>Linha do Tempo</h2>
      <p>Selecione o dia do roteiro abaixo</p>
    </div>

    <!-- Day Selector (Horizontal Scroll) -->
    <div class="day-selector">
      <button
        v-for="day in uniqueDays"
        :key="day.date"
        @click="selectDay(day.date)"
        class="day-tab"
        :class="{ 'is-active': selectedDay === day.date }"
      >
        <span class="day-num">{{ day.formattedDate }}</span>
        <span class="day-city">{{ day.city.split(' ')[0] }}</span>
      </button>
    </div>

    <!-- Timeline Events list -->
    <div class="events-container">
      <!-- Meal alerts notification banners -->
      <div v-if="mealEvents.length > 0" class="meal-alerts-section">
        <div 
          v-for="(meal, idx) in mealEvents" 
          :key="idx" 
          class="meal-alert-card border-glow-green"
        >
          <div class="meal-alert-header">
            <span class="meal-alert-icon">🍽️</span>
            <span class="meal-alert-badge">REFEIÇÃO</span>
            <span class="meal-alert-time" v-if="meal.time">{{ meal.time }}</span>
          </div>
          <div class="meal-alert-body">
            <h4>{{ meal.attraction }}</h4>
            <p v-if="meal.obs">{{ meal.obs }}</p>
          </div>
        </div>
      </div>

      <div v-if="dayEvents.length === 0" class="empty-state">
        <p>Nenhuma atração programada para este dia.</p>
      </div>

      <div v-else class="timeline">
        <div 
          v-for="(event, index) in dayEvents" 
          :key="index"
          class="timeline-item"
          :class="{ 'is-active': activeEvent && activeEvent.attraction === event.attraction && activeEvent.date === event.date }"
        >
          <!-- Left side: Time indicator -->
          <div class="time-col">
            <span class="time-text">{{ event.time || '--:--' }}</span>
          </div>

          <!-- Middle: Dot with connected vertical line -->
          <div class="line-col">
            <div 
              class="timeline-dot" 
              :style="{ 
                borderColor: event.type === 'hotel' ? 'var(--neon-pink)' : 
                             event.type === 'train_station' ? 'var(--neon-orange)' : 
                             event.type === 'food' ? 'var(--neon-green)' : 'var(--neon-cyan)' 
              }"
            ></div>
            <div class="timeline-line"></div>
          </div>

          <!-- Right side: Card content -->
          <div class="content-col">
            <div class="event-card" @click="focusEvent(event, false)">
              <div class="event-card-header">
                <span class="event-type-label" :class="'type-' + event.type">{{ event.type.replace('_', ' ') }}</span>
                
                <!-- Ticket Shortcut Badge -->
                <button 
                  v-if="hasTicket(event)" 
                  @click.stop="emit('open-vault', getTicketCategory(event))" 
                  class="ticket-badge"
                  title="Abrir ingresso no Cofre"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ticket-icon"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/></svg>
                  TICKET
                </button>
              </div>

              <h3>{{ event.attraction }}</h3>
              <p v-if="event.obs" class="event-obs">{{ event.obs }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.itinerary-panel {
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
  margin-bottom: 16px;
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

.city-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 800;
  color: var(--neon-cyan);
  text-transform: uppercase;
  margin-bottom: 8px;
  background: rgba(0, 240, 255, 0.05);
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

/* Day Selector Scrollbar horizontal */
.day-selector {
  display: flex;
  flex-shrink: 0; /* Prevent the day tabs from shrinking when list is long */
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 4px;
  margin-bottom: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  /* Hide scrollbar for Chrome, Safari and Opera */
  &::-webkit-scrollbar {
    display: none;
  }
  /* Hide scrollbar for IE, Edge and Firefox */
  -ms-overflow-style: none;  /* IE and Edge */
  scrollbar-width: none;  /* Firefox */
}

.day-tab {
  flex: 0 0 auto;
  min-width: 76px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 8px 4px;
  gap: 3px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.05);
  cursor: pointer;
  color: var(--text-secondary);
  transition: all 0.3s ease;
}

.day-tab:hover {
  background: rgba(255, 255, 255, 0.06);
  color: var(--text-primary);
}

.day-tab.is-active {
  background: rgba(0, 240, 255, 0.1);
  border-color: var(--neon-cyan);
  color: var(--neon-cyan);
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.15);
}

.day-num {
  font-size: 0.9rem;
  font-weight: 700;
}

.day-city {
  font-size: 0.62rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 68px;
  text-align: center;
}

/* Timeline listing */
.events-container {
  flex: 1;
  overflow-y: auto;
  padding-right: 4px;
}

.empty-state {
  text-align: center;
  color: var(--text-muted);
  padding: 40px 0;
  font-size: 0.9rem;
}

.timeline {
  position: relative;
  padding-left: 4px;
}

.timeline-item {
  display: flex;
  margin-bottom: 18px;
  position: relative;
}

.timeline-item:last-child {
  margin-bottom: 0;
}

/* Time Indicator */
.time-col {
  width: 50px;
  flex-shrink: 0;
  text-align: right;
  padding-top: 14px;
}

.time-text {
  font-size: 0.82rem;
  font-weight: 800;
  color: var(--text-primary);
  opacity: 0.9;
}

/* Line & Dots */
.line-col {
  width: 30px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

.timeline-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 3px solid var(--neon-cyan);
  background: var(--bg-dark);
  z-index: 2;
  margin-top: 16px;
  box-shadow: 0 0 8px currentColor;
  transition: all 0.3s ease;
}

.timeline-item.is-active .timeline-dot {
  transform: scale(1.3);
  background: currentColor !important;
}

.timeline-line {
  position: absolute;
  top: 28px;
  bottom: -28px;
  width: 2px;
  background: rgba(255, 255, 255, 0.05);
  z-index: 1;
}

.timeline-item:last-child .timeline-line {
  display: none;
}

/* Card details */
.content-col {
  flex: 1;
}

.event-card {
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 12px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.event-card:hover {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.12);
  transform: translateY(-2px);
}

.timeline-item.is-active .event-card {
  border-color: rgba(0, 240, 255, 0.3);
  background: rgba(0, 240, 255, 0.03);
  box-shadow: 0 4px 15px rgba(0, 240, 255, 0.05);
}

.event-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.event-type-label {
  font-size: 0.6rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 2px 6px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.05);
  color: var(--text-secondary);
}

.event-type-label.type-attraction {
  color: var(--neon-cyan);
  background: rgba(0, 240, 255, 0.1);
}

.event-type-label.type-hotel {
  color: var(--neon-pink);
  background: rgba(255, 0, 127, 0.1);
}

.event-type-label.type-train_station {
  color: var(--neon-orange);
  background: rgba(255, 159, 28, 0.1);
}

.event-type-label.type-food {
  color: var(--neon-green);
  background: rgba(57, 255, 20, 0.1);
}

.ticket-badge {
  display: flex;
  align-items: center;
  gap: 3px;
  background: rgba(255, 0, 127, 0.15);
  color: var(--neon-pink);
  border: 1px solid rgba(255, 0, 127, 0.3);
  border-radius: 4px;
  padding: 2px 6px;
  font-size: 0.6rem;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.2s ease;
}

.ticket-badge:hover {
  background: var(--neon-pink);
  color: #fff;
  box-shadow: 0 0 10px var(--neon-pink);
}

.ticket-icon {
  width: 10px;
  height: 10px;
}

.event-card h3 {
  font-size: 0.95rem;
  font-weight: 600;
  color: #fff;
  line-height: 1.3;
}

.event-obs {
  font-size: 0.78rem;
  color: var(--text-secondary);
  margin-top: 4px;
  line-height: 1.4;
  white-space: pre-wrap;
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
  background: rgba(0, 240, 255, 0.08);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: var(--neon-cyan);
  font-family: var(--font-family);
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}

.route-btn:hover {
  background: var(--neon-cyan);
  color: #000;
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.4);
}

.btn-icon {
  width: 12px;
  height: 12px;
}

@media (max-width: 767px) {
  .itinerary-panel {
    top: auto;
    bottom: 16px;
    right: 16px;
    left: 16px;
    width: auto;
    max-height: 50vh;
  }
}

/* Meal Alerts Styles */
.meal-alerts-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 20px;
}

.meal-alert-card {
  background: rgba(57, 255, 20, 0.03);
  border: 1px solid rgba(57, 255, 20, 0.2);
  border-radius: 12px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  box-shadow: 0 4px 15px rgba(57, 255, 20, 0.02);
}

.meal-alert-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.meal-alert-icon {
  font-size: 1.1rem;
}

.meal-alert-badge {
  font-size: 0.6rem;
  font-weight: 800;
  color: var(--neon-green);
  letter-spacing: 0.5px;
  padding: 2px 6px;
  background: rgba(57, 255, 20, 0.1);
  border-radius: 4px;
}

.meal-alert-time {
  margin-left: auto;
  font-size: 0.72rem;
  font-weight: 800;
  color: var(--neon-green);
}

.meal-alert-body h4 {
  font-size: 0.9rem;
  font-weight: 700;
  color: #fff;
  margin-bottom: 2px;
}

.meal-alert-body p {
  font-size: 0.75rem;
  color: var(--text-secondary);
  line-height: 1.3;
}

.border-glow-green {
  box-shadow: 0 0 10px rgba(57, 255, 20, 0.15);
}
</style>

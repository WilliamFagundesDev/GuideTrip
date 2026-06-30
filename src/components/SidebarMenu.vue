<script setup>
import { ref } from 'vue'

const props = defineProps({
  activePanel: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:activePanel'])

const isOpen = ref(false)

const menuItems = [
  {
    id: 'itinerary',
    label: 'Meu Roteiro',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
    color: 'var(--neon-cyan)'
  },
  {
    id: 'restaurants',
    label: 'Restaurantes',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Z"/><path d="M19 15v7"/></svg>`,
    color: 'var(--neon-green)'
  },
  {
    id: 'markets',
    label: 'Mercados Próximos',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>`,
    color: 'var(--neon-orange)'
  },
  {
    id: 'vault',
    label: 'Cofre de Documentos',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/><path d="M2 10h20"/></svg>`,
    color: 'var(--neon-pink)'
  },
  {
    id: 'ar',
    label: 'Realidade Aumentada',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v1.5"/><path d="M21 16.5V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1.5"/><path d="M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/></svg>`,
    color: 'var(--neon-purple)'
  }
]

function toggleMenu() {
  isOpen.value = !isOpen.value
}

function selectPanel(panelId) {
  if (props.activePanel === panelId) {
    emit('update:activePanel', '')
  } else {
    emit('update:activePanel', panelId)
  }
  // Close menu on mobile after selection
  if (window.innerWidth < 768) {
    isOpen.value = false
  }
}
</script>

<template>
  <div class="sidebar-wrapper">
    <!-- Floating Menu Trigger Toggle -->
    <button 
      @click="toggleMenu" 
      class="menu-trigger glass-panel border-glow-cyan"
      :class="{ 'is-active': isOpen }"
      aria-label="Abrir Menu"
    >
      <div class="hamburger">
        <span class="line line-1"></span>
        <span class="line line-2"></span>
        <span class="line line-3"></span>
      </div>
    </button>

    <!-- Sidebar Drawer -->
    <aside 
      class="sidebar glass-panel" 
      :class="{ 'is-open': isOpen }"
    >
      <div class="sidebar-header">
        <h2 class="text-glow-cyan">ITÁLIA 2026</h2>
        <p>Guia de Viagem Pessoal</p>
      </div>

      <nav class="sidebar-nav">
        <button
          v-for="item in menuItems"
          :key="item.id"
          @click="selectPanel(item.id)"
          class="nav-item"
          :class="{ 'is-active': activePanel === item.id }"
          :style="{ '--item-color': item.color }"
        >
          <div class="nav-icon" v-html="item.icon"></div>
          <span class="nav-label">{{ item.label }}</span>
          <div class="nav-indicator"></div>
        </button>
      </nav>

      <div class="sidebar-footer">
        <p>Roma • Florença • Veneza</p>
        <p>Milão • St. Moritz • Zurique</p>
      </div>
    </aside>

    <!-- Overlay backdrop for mobile when menu is open -->
    <div 
      v-if="isOpen" 
      @click="toggleMenu" 
      class="sidebar-backdrop"
    ></div>
  </div>
</template>

<style scoped>
.sidebar-wrapper {
  position: relative;
  z-index: 100;
}

/* Floating Trigger Button */
.menu-trigger {
  position: fixed;
  top: 16px;
  left: 16px;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  z-index: 110;
  cursor: pointer;
  background: rgba(13, 17, 30, 0.85);
  box-shadow: 0 4px 15px rgba(0, 240, 255, 0.1);
}

.hamburger {
  width: 20px;
  height: 14px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
}

.line {
  display: block;
  height: 2px;
  width: 100%;
  background: var(--neon-cyan);
  border-radius: 10px;
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

/* Hamburger animations */
.is-active .line-1 {
  transform: translateY(6px) rotate(45deg);
}

.is-active .line-2 {
  opacity: 0;
  transform: scaleX(0);
}

.is-active .line-3 {
  transform: translateY(-6px) rotate(-45deg);
}

/* Sidebar Drawer style */
.sidebar {
  position: fixed;
  top: 80px;
  left: 16px;
  width: 280px;
  max-height: calc(100vh - 110px);
  z-index: 105;
  display: flex;
  flex-direction: column;
  padding: 24px 16px;
  transform: translateX(-320px);
  opacity: 0;
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  pointer-events: none;
}

.sidebar.is-open {
  transform: translateX(0);
  opacity: 1;
  pointer-events: auto;
}

.sidebar-header {
  margin-bottom: 30px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.sidebar-header h2 {
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: 2px;
  color: var(--neon-cyan);
}

.sidebar-header p {
  font-size: 0.8rem;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-top: 4px;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.05);
  color: var(--text-secondary);
  font-family: var(--font-family);
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  position: relative;
  overflow: hidden;
}

.nav-icon {
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.3s ease;
}

.nav-icon :deep(svg) {
  width: 100%;
  height: 100%;
}

.nav-item:hover {
  background: var(--panel-bg-hover);
  color: var(--text-primary);
  border-color: rgba(255, 255, 255, 0.15);
}

.nav-item:hover .nav-icon {
  transform: scale(1.1);
  color: var(--item-color);
}

.nav-item.is-active {
  background: rgba(255, 255, 255, 0.05);
  border-color: var(--item-color);
  color: var(--text-primary);
  box-shadow: inset 0 0 10px rgba(255, 255, 255, 0.02), 0 0 8px rgba(0, 240, 255, 0.05);
}

.nav-indicator {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: var(--item-color);
  transform: scaleY(0);
  transition: transform 0.3s ease;
}

.nav-item.is-active .nav-indicator {
  transform: scaleY(1);
}

.sidebar-footer {
  margin-top: auto;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  font-size: 0.72rem;
  color: var(--text-muted);
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

/* Mobile backdrop */
.sidebar-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  z-index: 102;
}

@media (max-width: 767px) {
  .sidebar {
    width: calc(100vw - 32px);
    max-height: calc(100vh - 110px);
  }
}
</style>

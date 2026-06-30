<script setup>
import { ref, onMounted } from 'vue'

const props = defineProps({
  defaultCategory: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['close'])

const catalog = ref(null)
const selectedCategory = ref('')
const loading = ref(true)
const baseUrl = import.meta.env.BASE_URL

// Category visual definitions
const categories = [
  {
    id: 'Aereo',
    label: 'Aéreo',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>`,
    color: 'var(--neon-cyan)',
    bg: 'rgba(0, 240, 255, 0.05)'
  },
  {
    id: 'Hospedagem',
    label: 'Hospedagens',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
    color: 'var(--neon-pink)',
    bg: 'rgba(255, 0, 127, 0.05)'
  },
  {
    id: 'Passeios',
    label: 'Passeios',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/><path d="M2 12h20"/></svg>`,
    color: 'var(--neon-green)',
    bg: 'rgba(57, 255, 20, 0.05)'
  },
  {
    id: 'Seguro',
    label: 'Seguro',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,
    color: 'var(--neon-purple)',
    bg: 'rgba(157, 78, 221, 0.05)'
  },
  {
    id: 'Trem',
    label: 'Trem',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/></svg>`,
    color: 'var(--neon-orange)',
    bg: 'rgba(255, 159, 28, 0.05)'
  }
]

onMounted(async () => {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}documents/catalog.json`)
    if (res.ok) {
      catalog.value = await res.json()
    }
  } catch (err) {
    console.error('Failed to load documents catalog', err)
  } finally {
    loading.value = false
  }

  // Set default category if provided
  if (props.defaultCategory) {
    selectedCategory.value = props.defaultCategory
  }
})

function selectCategory(catId) {
  selectedCategory.value = selectedCategory.value === catId ? '' : catId
}
</script>

<template>
  <div class="vault-panel glass-panel anim-slide-right">
    <!-- Panel Header -->
    <div class="panel-header">
      <div class="close-btn" @click="emit('close')">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
      </div>
      <div class="vault-badge border-glow-pink">COFRE DIGITAL</div>
      <h2>Meus Documentos</h2>
      <p>Acesse seus comprovantes e passagens offline</p>
    </div>

    <!-- Loading Indicator -->
    <div v-if="loading" class="loading-state">
      <div class="loader"></div>
      <p>Carregando cofre de tickets...</p>
    </div>

    <div v-else class="vault-content">
      <!-- Category Folders Grid (when no folder is selected) -->
      <div v-if="!selectedCategory" class="folders-grid">
        <div
          v-for="cat in categories"
          :key="cat.id"
          @click="selectCategory(cat.id)"
          class="folder-card"
          :style="{ '--folder-color': cat.color, '--folder-bg': cat.bg }"
        >
          <div class="folder-icon-wrapper" v-html="cat.icon"></div>
          <span class="folder-label">{{ cat.label }}</span>
          <span class="folder-count" v-if="catalog && catalog[cat.id]">
            {{ catalog[cat.id].length }} {{ catalog[cat.id].length === 1 ? 'arquivo' : 'arquivos' }}
          </span>
        </div>
      </div>

      <!-- Selected Folder View -->
      <div v-else class="selected-folder-view">
        <!-- Back Button -->
        <button @click="selectedCategory = ''" class="back-btn">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="back-icon"><path d="m15 18-6-6 6-6"/></svg>
          Voltar às pastas
        </button>

        <div class="folder-title" :style="{ color: categories.find(c => c.id === selectedCategory).color }">
          <span class="title-icon" v-html="categories.find(c => c.id === selectedCategory).icon"></span>
          <h3>{{ categories.find(c => c.id === selectedCategory).label }}</h3>
        </div>

        <!-- Files List -->
        <div class="files-list">
          <div 
            v-if="!catalog || !catalog[selectedCategory] || catalog[selectedCategory].length === 0" 
            class="empty-folder"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="empty-icon"><path d="M4 22V4c0-.5.2-1 .6-1.4C5 2.2 5.5 2 6 2h8.5L20 7.5V20c0 .5-.2 1-.6 1.4-.4.4-.9.6-1.4.6H4Z"/><path d="M14 2v6h6"/><path d="M8 18h8"/><path d="M8 14h8"/></svg>
            <p>Nenhum comprovante nesta pasta.</p>
          </div>

          <a
            v-else
            v-for="(file, idx) in catalog[selectedCategory]"
            :key="idx"
            :href="baseUrl + file.url"
            target="_blank"
            class="file-item-link"
          >
            <div class="file-item" :style="{ borderColor: categories.find(c => c.id === selectedCategory).color + '30' }">
              <div class="file-icon" v-html="categories.find(c => c.id === selectedCategory).icon" :style="{ color: categories.find(c => c.id === selectedCategory).color }"></div>
              <div class="file-info">
                <span class="file-name">{{ file.name.replace('.pdf', '') }}</span>
                <span class="file-type">Documento PDF</span>
              </div>
              <div class="download-icon" :style="{ color: categories.find(c => c.id === selectedCategory).color }">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
              </div>
            </div>
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.vault-panel {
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

.vault-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.72rem;
  font-weight: 800;
  color: var(--neon-pink);
  text-transform: uppercase;
  margin-bottom: 8px;
  background: rgba(255, 0, 127, 0.05);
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

.vault-content {
  flex: 1;
  overflow-y: auto;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 50px 0;
  gap: 12px;
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.loader {
  width: 32px;
  height: 32px;
  border: 3px solid rgba(0, 240, 255, 0.1);
  border-top-color: var(--neon-cyan);
  border-radius: 50%;
  animation: spin 1s infinite linear;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Folders Grid layout */
.folders-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  padding: 4px;
}

.folder-card {
  background: var(--folder-bg);
  border: 1px solid rgba(255, 255, 255, 0.04);
  border-left: 4px solid var(--folder-color);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
  position: relative;
}

.folder-card:hover {
  transform: translateY(-4px);
  background: rgba(255, 255, 255, 0.04);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2), 0 0 10px rgba(255, 255, 255, 0.02);
  border-color: var(--folder-color);
}

.folder-icon-wrapper {
  width: 32px;
  height: 32px;
  color: var(--folder-color);
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.folder-icon-wrapper :deep(svg) {
  width: 100%;
  height: 100%;
}

.folder-label {
  font-size: 0.92rem;
  font-weight: 700;
  color: #fff;
  margin-bottom: 4px;
}

.folder-count {
  font-size: 0.72rem;
  color: var(--text-secondary);
}

/* Selected folder list view */
.selected-folder-view {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  color: var(--neon-cyan);
  font-family: var(--font-family);
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  padding: 4px 0;
  width: fit-content;
  transition: opacity 0.2s ease;
}

.back-btn:hover {
  opacity: 0.8;
}

.back-icon {
  width: 16px;
  height: 16px;
}

.folder-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.1rem;
  font-weight: 800;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.title-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.title-icon :deep(svg) {
  width: 100%;
  height: 100%;
}

.files-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.file-item-link {
  text-decoration: none;
  color: inherit;
}

.file-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  transition: all 0.2s ease;
}

.file-item:hover {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.12);
  transform: translateX(2px);
}

.file-icon {
  width: 24px;
  height: 24px;
  color: var(--neon-pink);
  flex-shrink: 0;
}

.file-icon svg {
  width: 100%;
  height: 100%;
}

.file-info {
  flex: 1;
  min-width: 0; /* Enable text ellipsis */
}

.file-name {
  display: block;
  font-size: 0.85rem;
  font-weight: 600;
  color: #fff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-type {
  display: block;
  font-size: 0.7rem;
  color: var(--text-secondary);
}

.download-icon {
  width: 16px;
  height: 16px;
  color: var(--neon-cyan);
  opacity: 0.7;
  transition: opacity 0.2s ease;
}

.file-item:hover .download-icon {
  opacity: 1;
}

.empty-folder {
  text-align: center;
  color: var(--text-muted);
  padding: 30px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.empty-icon {
  width: 32px;
  height: 32px;
}

@media (max-width: 767px) {
  .vault-panel {
    top: auto;
    bottom: 16px;
    right: 16px;
    left: 16px;
    width: auto;
    max-height: 50vh;
  }
  
  .folders-grid {
    grid-template-columns: 1fr;
  }
}
</style>

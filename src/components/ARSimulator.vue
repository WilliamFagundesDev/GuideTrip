<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  targetPlace: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['close'])

const videoElement = ref(null)
const cameraActive = ref(false)
const cameraError = ref(false)
const heading = ref(0)
const pitch = ref(-5)
const roll = ref(2)
const scanning = ref(true)

let stream = null
let animationFrameId = null
let headingInterval = null

onMounted(async () => {
  // Try to start real device camera
  try {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }, // Back camera for AR
        audio: false
      })
      if (videoElement.value) {
        videoElement.value.srcObject = stream
        cameraActive.value = true
      }
    } else {
      cameraError.value = true
    }
  } catch (err) {
    console.warn('Camera access denied or unavailable. Using high-tech simulated telemetry.', err)
    cameraError.value = true
  }

  // Simulate compass and telemetry data changing over time
  headingInterval = setInterval(() => {
    // Add random fluctuations to heading, pitch, roll to simulate hand holding
    heading.value = (heading.value + (Math.random() * 4 - 2) + 360) % 360
    pitch.value = -5 + (Math.sin(Date.now() / 400) * 3)
    roll.value = 1.5 + (Math.cos(Date.now() / 500) * 2)
  }, 100)

  // Simulation: scan finishes after 3 seconds
  setTimeout(() => {
    scanning.value = false
  }, 2500)
})

onUnmounted(() => {
  // Stop camera stream
  if (stream) {
    stream.getTracks().forEach(track => track.stop())
  }
  if (headingInterval) clearInterval(headingInterval)
  if (animationFrameId) cancelAnimationFrame(animationFrameId)
})
</script>

<template>
  <div class="ar-container">
    <!-- Camera feed (Background) -->
    <video 
      v-if="cameraActive"
      ref="videoElement" 
      autoplay 
      playsinline 
      class="camera-feed"
    ></video>

    <!-- Fallback Hologram Mesh when camera is disabled/unsupported -->
    <div v-else class="hologram-fallback">
      <div class="telemetry-grid"></div>
      <div class="telemetry-rings">
        <div class="ring outer"></div>
        <div class="ring middle"></div>
        <div class="ring inner"></div>
      </div>
      <div class="fallback-warning">
        <p>MODO DE SIMULAÇÃO TELEMÉTRICA</p>
        <span>Câmera física indisponível ou permissão negada</span>
      </div>
    </div>

    <!-- HUD Overlay -->
    <div class="hud-overlay">
      <!-- Top Bar: Telemetry Status and Close -->
      <div class="hud-header">
        <div class="hud-telemetry">
          <div class="telemetry-dotpulse"></div>
          <span>SYS STATUS: ACTIVE [WEBXR MOCK]</span>
        </div>
        <button class="close-ar-btn" @click="emit('close')">
          SAIR AR
        </button>
      </div>

      <!-- Center Crosshair and Scan Target -->
      <div class="center-sight">
        <div class="reticle">
          <span class="bracket top-left"></span>
          <span class="bracket top-right"></span>
          <span class="bracket bottom-left"></span>
          <span class="bracket bottom-right"></span>
        </div>

        <!-- Scanning overlay animation -->
        <div v-if="scanning" class="scanning-loader">
          <div class="scanner-bar"></div>
          <span class="scan-text">ANALISANDO SINAL GPS...</span>
        </div>

        <!-- AR Target Overlay Card (Floating in the middle/top of sight) -->
        <div v-else-if="targetPlace" class="ar-target-marker">
          <div class="marker-pointer"></div>
          <div class="target-card glass-panel">
            <div class="target-card-header">
              <span class="target-distance">120m</span>
              <span class="target-accuracy">ACC: 98%</span>
            </div>
            <h3>{{ targetPlace.attraction }}</h3>
            <p>{{ targetPlace.obs || 'Siga a seta de orientação abaixo.' }}</p>
          </div>
        </div>
      </div>

      <!-- Bottom Panel: Navigation HUD & Telemetry Details -->
      <div class="hud-footer">
        <!-- Digital Compass -->
        <div class="hud-compass">
          <div class="compass-ring" :style="{ transform: `rotate(${-heading}deg)` }">
            <span class="dir dir-n">N</span>
            <span class="dir dir-e">E</span>
            <span class="dir dir-s">S</span>
            <span class="dir dir-w">W</span>
            <div class="compass-ticks"></div>
          </div>
          <div class="compass-pointer"></div>
          <div class="heading-value">{{ Math.round(heading) }}°</div>
        </div>

        <!-- Telemetry Parameters List -->
        <div class="telemetry-data glass-panel">
          <div class="data-row">
            <span class="label">PITCH:</span>
            <span class="val">{{ pitch.toFixed(2) }}°</span>
          </div>
          <div class="data-row">
            <span class="label">ROLL:</span>
            <span class="val">{{ roll.toFixed(2) }}°</span>
          </div>
          <div class="data-row" v-if="targetPlace">
            <span class="label">TARGET:</span>
            <span class="val text-glow-cyan">{{ targetPlace.attraction.substring(0, 15) }}...</span>
          </div>
          <div class="data-row">
            <span class="label">GPS LAT:</span>
            <span class="val" v-if="targetPlace && targetPlace.coords">{{ targetPlace.coords[1].toFixed(5) }}</span>
            <span class="val" v-else>41.89550</span>
          </div>
          <div class="data-row">
            <span class="label">GPS LNG:</span>
            <span class="val" v-if="targetPlace && targetPlace.coords">{{ targetPlace.coords[0].toFixed(5) }}</span>
            <span class="val" v-else>12.50410</span>
          </div>
        </div>

        <!-- Big Direction Arrow Overlay -->
        <div class="direction-guide">
          <div class="guide-arrow" :class="{ 'scanning': scanning }">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
          </div>
          <div class="guide-instruction">
            <span v-if="scanning">LOCALIZANDO SATÉLITES...</span>
            <span v-else-if="targetPlace">SIGA EM FRENTE SENTIDO AO LOCAL</span>
            <span v-else>APONTE O CELULAR PARA A RUA</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ar-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 200;
  background: #000;
  overflow: hidden;
}

.camera-feed {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: 1;
}

/* Simulated space mockup */
.hologram-fallback {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(circle, #0e1628 0%, #040811 100%);
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.telemetry-grid {
  position: absolute;
  width: 200%;
  height: 200%;
  background-image: 
    linear-gradient(rgba(0, 240, 255, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 240, 255, 0.05) 1px, transparent 1px);
  background-size: 40px 40px;
  transform: perspective(500px) rotateX(60deg) translateY(-20%);
  animation: gridScroll 10s infinite linear;
}

@keyframes gridScroll {
  from { background-position: 0 0; }
  to { background-position: 0 400px; }
}

.telemetry-rings {
  position: absolute;
  width: 300px;
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0.15;
}

.ring {
  position: absolute;
  border: 1px dashed var(--neon-cyan);
  border-radius: 50%;
}

.ring.outer {
  width: 100%;
  height: 100%;
  animation: spin 30s infinite linear;
}

.ring.middle {
  width: 70%;
  height: 70%;
  border-style: solid;
  border-width: 2px;
  border-color: rgba(0, 240, 255, 0.4) transparent;
  animation: spinReverse 20s infinite linear;
}

.ring.inner {
  width: 40%;
  height: 40%;
  animation: spin 10s infinite linear;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes spinReverse {
  to { transform: rotate(-360deg); }
}

.fallback-warning {
  z-index: 2;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.fallback-warning p {
  color: var(--neon-cyan);
  font-weight: 800;
  letter-spacing: 2px;
  text-shadow: 0 0 10px rgba(0, 240, 255, 0.5);
  font-size: 1.1rem;
}

.fallback-warning span {
  color: var(--text-secondary);
  font-size: 0.8rem;
}

/* HUD System Overlay */
.hud-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 2;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 24px;
}

/* Header */
.hud-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 10;
}

.hud-telemetry {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(13, 17, 30, 0.6);
  backdrop-filter: blur(4px);
  padding: 6px 12px;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.05);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 1px;
}

.telemetry-dotpulse {
  width: 8px;
  height: 8px;
  background: var(--neon-cyan);
  border-radius: 50%;
  animation: pulseGlow 1.5s infinite;
}

.close-ar-btn {
  background: rgba(255, 0, 127, 0.2);
  border: 1px solid rgba(255, 0, 127, 0.5);
  color: #fff;
  font-family: var(--font-family);
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 1px;
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.close-ar-btn:hover {
  background: var(--neon-pink);
  box-shadow: 0 0 10px var(--neon-pink);
}

/* Center Sight (Sight Reticle) */
.center-sight {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  z-index: 5;
}

.reticle {
  position: relative;
  width: 140px;
  height: 140px;
  opacity: 0.5;
}

.bracket {
  position: absolute;
  width: 20px;
  height: 20px;
  border: 2px solid var(--neon-cyan);
}

.bracket.top-left {
  top: 0;
  left: 0;
  border-right: none;
  border-bottom: none;
}

.bracket.top-right {
  top: 0;
  right: 0;
  border-left: none;
  border-bottom: none;
}

.bracket.bottom-left {
  bottom: 0;
  left: 0;
  border-right: none;
  border-top: none;
}

.bracket.bottom-right {
  bottom: 0;
  right: 0;
  border-left: none;
  border-top: none;
}

/* Scanning loading line */
.scanning-loader {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.scanner-bar {
  width: 200px;
  height: 2px;
  background: var(--neon-cyan);
  box-shadow: 0 0 10px var(--neon-cyan);
  animation: scanLine 2.5s infinite ease-in-out;
}

@keyframes scanLine {
  0% { transform: translateY(-70px); opacity: 0.1; }
  50% { opacity: 1; }
  100% { transform: translateY(70px); opacity: 0.1; }
}

.scan-text {
  font-size: 0.72rem;
  font-weight: 800;
  color: var(--neon-cyan);
  letter-spacing: 2px;
  animation: blink 1s infinite alternate;
}

@keyframes blink {
  from { opacity: 0.4; }
  to { opacity: 1; }
}

/* AR marker bubble floating */
.ar-target-marker {
  position: absolute;
  top: 15%;
  animation: floatAR 3s infinite ease-in-out;
  display: flex;
  flex-direction: column;
  align-items: center;
}

@keyframes floatAR {
  0% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
  100% { transform: translateY(0); }
}

.target-card {
  width: 240px;
  padding: 12px;
  background: rgba(13, 17, 30, 0.8);
  border-color: rgba(0, 240, 255, 0.3);
}

.target-card-header {
  display: flex;
  justify-content: space-between;
  font-size: 0.65rem;
  font-weight: 800;
  margin-bottom: 6px;
}

.target-distance {
  color: var(--neon-cyan);
}

.target-accuracy {
  color: var(--text-muted);
}

.target-card h3 {
  font-size: 0.92rem;
  color: #fff;
  font-weight: 700;
}

.target-card p {
  font-size: 0.72rem;
  color: var(--text-secondary);
  margin-top: 4px;
}

.marker-pointer {
  width: 0;
  height: 0;
  border-left: 10px solid transparent;
  border-right: 10px solid transparent;
  border-top: 10px solid rgba(0, 240, 255, 0.4);
  margin-top: 1px;
}

/* Footer elements */
.hud-footer {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  z-index: 10;
}

/* Digital Compass */
.hud-compass {
  position: relative;
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: rgba(13, 17, 30, 0.6);
  border: 1px solid rgba(0, 240, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.compass-ring {
  position: absolute;
  width: 84%;
  height: 84%;
  border-radius: 50%;
  transition: transform 0.1s ease-out;
}

.dir {
  position: absolute;
  font-size: 0.7rem;
  font-weight: 800;
  color: var(--text-secondary);
}

.dir-n { top: 2px; left: 50%; transform: translateX(-50%); color: var(--neon-cyan); }
.dir-e { right: 2px; top: 50%; transform: translateY(-50%); }
.dir-s { bottom: 2px; left: 50%; transform: translateX(-50%); }
.dir-w { left: 2px; top: 50%; transform: translateY(-50%); }

.compass-ticks {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: 2px dotted rgba(255, 255, 255, 0.1);
}

.compass-pointer {
  position: absolute;
  top: 10px;
  width: 0;
  height: 0;
  border-left: 6px solid transparent;
  border-right: 6px solid transparent;
  border-bottom: 12px solid var(--neon-pink);
  z-index: 3;
}

.heading-value {
  font-size: 0.85rem;
  font-weight: 800;
  color: #fff;
  z-index: 2;
}

/* Direction guides */
.direction-guide {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.guide-arrow {
  width: 54px;
  height: 54px;
  border-radius: 50%;
  background: rgba(0, 240, 255, 0.15);
  border: 2px solid var(--neon-cyan);
  box-shadow: 0 0 15px rgba(0, 240, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--neon-cyan);
}

.guide-arrow.scanning {
  animation: rotateGuide 2s infinite linear;
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.2);
  color: var(--text-muted);
  box-shadow: none;
}

@keyframes rotateGuide {
  to { transform: rotate(360deg); }
}

.guide-arrow svg {
  width: 24px;
  height: 24px;
  stroke-width: 3px;
}

.guide-instruction {
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 1px;
  text-align: center;
  color: #fff;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.8);
}

/* Telemetry box */
.telemetry-data {
  width: 140px;
  padding: 8px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  background: rgba(13, 17, 30, 0.6);
  border-color: rgba(255, 255, 255, 0.05);
  font-size: 0.6rem;
  font-family: monospace;
  flex-shrink: 0;
}

.data-row {
  display: flex;
  justify-content: space-between;
}

.data-row .label {
  color: var(--text-muted);
}

.data-row .val {
  color: var(--text-secondary);
  font-weight: 700;
}

@media (max-width: 767px) {
  .hud-overlay {
    padding: 16px;
  }
  
  .hud-footer {
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px;
  }
  
  .direction-guide {
    order: -1;
    width: 100%;
  }
  
  .hud-compass, .telemetry-data {
    width: 45%;
    height: 80px;
  }
  
  .hud-compass {
    height: 80px;
    width: 80px;
  }
}
</style>

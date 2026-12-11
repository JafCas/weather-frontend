<script setup lang="ts">
import { computed } from 'vue';
import { useWeatherStore } from '../stores/weather';
import { getWeatherIcon } from '../utils/weather';
import { useI18n } from 'vue-i18n';
import * as icons from 'lucide-vue-next';

const weatherStore = useWeatherStore();
const { t } = useI18n();

const weather = computed(() => weatherStore.weather?.current);

const IconComponent = computed(() => {
  if (!weather.value) return icons.Loader2;
  const iconName = getWeatherIcon(weather.value.weathercode);
  return (icons as any)[iconName] || icons.Sun;
});

const orbGradient = computed(() => {
  const code = weather.value?.weathercode;
  if (code === undefined || code === 0) {
    return 'linear-gradient(135deg, #f6d3a8, #e39a6c)';
  }
  if (code === 1 || code === 2) {
    return 'linear-gradient(135deg, #f1d9bd, #a9c4d9)';
  }
  if (code === 3) {
    return 'linear-gradient(135deg, #cfd3d8, #9aa3ad)';
  }
  if (code >= 45 && code <= 48) {
    return 'linear-gradient(135deg, #dcd9d4, #b2b3b4)';
  }
  if ((code >= 51 && code <= 65) || (code >= 80 && code <= 82)) {
    return 'linear-gradient(135deg, #c4d6e4, #7fa1bc)';
  }
  if ((code >= 66 && code <= 77) || (code >= 85 && code <= 86)) {
    return 'linear-gradient(135deg, #f2f4f7, #bfd0df)';
  }
  if (code >= 95) {
    return 'linear-gradient(135deg, #b6b4c4, #7a7894)';
  }
  return 'linear-gradient(135deg, #f6d3a8, #e39a6c)';
});
</script>

<template>
  <section
    aria-live="polite"
    class="weather-widget-root weather-widget glass-panel sk-raised"
    :class="{ 'pulse-soft': !weather }"
  >
    <div v-if="weather" class="hero-grid">
      <div class="hero-info">
        <div class="widget-header">
          <div class="location-block">
            <div class="status-row">
              <span class="sk-label">Live Conditions</span>
              <span
                v-if="weatherStore.isConnected"
                class="status-indicator online"
                title="Connected"
              />
              <span
                v-else
                class="status-indicator offline"
                title="Disconnected"
              />
            </div>
            <h2 class="city-name">{{ t('widget.city') }}</h2>
          </div>
        </div>

        <div class="temperature-row">
          <span class="temperature">{{ Math.round(weather.temperature) }}</span>
          <span class="temperature-unit">°</span>
        </div>

        <div class="meta-pills">
          <span class="meta-pill sk-inset">
            <span class="sk-label">Wind</span>
            <span class="meta-value">{{ Math.round(weather.windspeed) }} km/h</span>
          </span>
        </div>
      </div>

      <div class="orb-column">
        <div
          class="weather-orb sk-orb orb-drift"
          :style="{ background: orbGradient }"
        >
          <span class="orb-highlight" aria-hidden="true" />
          <component
            :is="IconComponent"
            :size="84"
            class="weather-icon"
            stroke-width="1.6"
          />
        </div>
      </div>
    </div>

    <div v-else class="widget-loading">
      <div class="loading-header">
        <h2 class="city-name-loading">{{ t('widget.city') }}</h2>
        <span
          v-if="weatherStore.isConnected"
          class="status-indicator online"
        />
        <span v-else class="status-indicator offline" />
      </div>
      <component :is="IconComponent" :size="44" class="loading-spinner" />
      <p class="loading-text">{{ t('widget.loading') }}</p>
    </div>
  </section>
</template>

<style scoped>
.weather-widget {
  position: relative;
  overflow: hidden;
  width: 100%;
  border-radius: 2.5rem;
  padding: 1.75rem;
}

@media (min-width: 640px) {
  .weather-widget {
    padding: 2.5rem;
  }
}

.hero-grid {
  display: grid;
  gap: 2rem;
  align-items: center;
}

@media (min-width: 768px) {
  .hero-grid {
    grid-template-columns: 1fr auto;
  }
}

.hero-info {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  order: 2;
}

@media (min-width: 768px) {
  .hero-info {
    order: 1;
  }
}

.widget-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  width: 100%;
}

.location-block {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.status-row {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.city-name {
  font-family: var(--font-display);
  font-size: 2.75rem;
  line-height: 1;
  color: var(--fg);
}

@media (min-width: 640px) {
  .city-name {
    font-size: 3.75rem;
  }
}

.status-indicator {
  display: inline-block;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 9999px;
  flex-shrink: 0;
}

.online {
  background: var(--sage);
  box-shadow: 0 0 8px var(--sage);
}

.offline {
  background: var(--danger);
  box-shadow: 0 0 8px var(--danger);
}

.temperature-row {
  display: flex;
  align-items: flex-start;
}

.temperature {
  font-family: var(--font-display);
  font-size: 6.5rem;
  line-height: 0.85;
  font-variant-numeric: tabular-nums;
  color: var(--fg);
}

.temperature-unit {
  font-family: var(--font-display);
  font-size: 3.25rem;
  line-height: 1;
  color: var(--accent);
  margin-top: 0.35rem;
}

@media (min-width: 640px) {
  .temperature {
    font-size: 9.5rem;
  }

  .temperature-unit {
    font-size: 4rem;
  }
}

.meta-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.meta-pill {
  display: inline-flex;
  align-items: baseline;
  gap: 0.5rem;
  border-radius: 9999px;
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
}

.meta-value {
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--fg);
}

.orb-column {
  order: 1;
  justify-self: center;
}

@media (min-width: 768px) {
  .orb-column {
    order: 2;
  }
}

.weather-orb {
  position: relative;
  display: grid;
  width: 11rem;
  height: 11rem;
  place-items: center;
  border-radius: 9999px;
}

@media (min-width: 640px) {
  .weather-orb {
    width: 15.5rem;
    height: 15.5rem;
  }
}

.orb-highlight {
  position: absolute;
  top: 1.25rem;
  left: 2rem;
  height: 2rem;
  width: 4rem;
  transform: rotate(-30deg);
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.4);
  filter: blur(12px);
  pointer-events: none;
}

.weather-icon {
  color: #3a3835;
  filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.14));
}

@media (min-width: 640px) {
  .weather-icon {
    transform: scale(1.25);
  }
}

.widget-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.25rem;
  padding: 2.5rem 1rem;
}

.loading-header {
  display: flex;
  align-items: center;
  gap: 0.625rem;
}

.city-name-loading {
  font-family: var(--font-display);
  font-size: 2rem;
  color: var(--fg);
}

.loading-spinner {
  animation: spin 2s linear infinite;
  color: var(--accent);
}

.loading-text {
  font-size: 0.9375rem;
  color: var(--muted);
}

@keyframes spin {
  100% {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .loading-spinner {
    animation: none;
  }
}
</style>

<script setup lang="ts">
import { computed } from 'vue';
import { useWeatherStore } from '../stores/weather';
import { getWeatherIcon, formatTime } from '../utils/weather';
import { useI18n } from 'vue-i18n';
import * as icons from 'lucide-vue-next';

const weatherStore = useWeatherStore();
const { t } = useI18n();

const forecast = computed(() => weatherStore.weather?.forecast || []);

const getIcon = (code: number) => {
  const iconName = getWeatherIcon(code);
  return (icons as any)[iconName] || icons.Sun;
};
</script>

<template>
  <section class="forecast-list">
    <h3 class="forecast-heading sk-label">{{ t('forecast.title') }}</h3>

    <ul v-if="forecast.length > 0" class="forecast-container">
      <li
        v-for="(item, index) in forecast"
        :key="item.time"
        class="forecast-item"
        :class="index === 0 ? 'sk-inset is-now' : 'sk-raised-sm'"
      >
        <span class="time sk-label" :class="{ 'is-now-label': index === 0 }">
          {{ formatTime(item.time) }}
        </span>
        <component
          :is="getIcon(item.weathercode)"
          :size="28"
          class="icon"
          stroke-width="1.75"
        />
        <span class="temp">{{ Math.round(item.temperature) }}°</span>
      </li>
    </ul>

    <div v-else class="forecast-loading sk-raised">
      {{ t('forecast.waiting') }}
    </div>
  </section>
</template>

<style scoped>
.forecast-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 100%;
}

.forecast-heading {
  text-align: start;
}

.forecast-container {
  display: flex;
  gap: 1rem;
  list-style: none;
  margin: -1rem -1.25rem;
  padding: 1rem 1.25rem;
  overflow-x: auto;
}

@media (min-width: 640px) {
  .forecast-container {
    margin: -1rem -0.75rem;
    padding: 1rem 0.75rem;
  }
}

.forecast-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.65rem;
  min-width: 6rem;
  flex-shrink: 0;
  border-radius: 9999px;
  padding: 1.125rem 0.75rem;
}

.time {
  font-size: 11px;
  white-space: nowrap;
}

.is-now-label {
  color: var(--accent);
}

.icon {
  color: var(--sky);
}

.is-now .icon {
  color: var(--accent);
}

.temp {
  font-size: 0.9375rem;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--fg);
}

.forecast-loading {
  border-radius: 1.5rem;
  padding: 2rem;
  text-align: center;
  font-size: 0.9375rem;
  color: var(--muted);
}
</style>

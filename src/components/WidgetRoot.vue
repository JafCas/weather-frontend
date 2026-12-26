<script setup lang="ts">
import WeatherWidget from "./WeatherWidget.vue";
import ForecastList from "./ForecastList.vue";

import type { ThemeMode } from "../types/contract";
export type { ThemeMode };

defineProps<{
  theme: ThemeMode;
  showForecast: boolean;
}>();
</script>

<template>
  <div
    class="weather-widget-root weather-widget-shell"
    :data-theme="theme"
  >
    <WeatherWidget />
    <ForecastList v-if="showForecast" />
  </div>
</template>

<style scoped>
.weather-widget-shell {
  display: flex;
  flex-direction: column;
  width: 100%;
  gap: 1.75rem;
}
</style>

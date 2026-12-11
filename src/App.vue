<script setup lang="ts">
import { onMounted, onUnmounted } from "vue";
import { useWeatherStore } from "./stores/weather";
import WeatherWidget from "./components/WeatherWidget.vue";
import ForecastList from "./components/ForecastList.vue";
import AppHeader from "./components/AppHeader.vue";

const weatherStore = useWeatherStore();

onMounted(() => {
  weatherStore.connect();
});

onUnmounted(() => {
  weatherStore.disconnect();
});
</script>

<template>
  <div class="app-container">
    <AppHeader />
    <main class="dashboard-main">
      <WeatherWidget />
      <ForecastList />
    </main>
  </div>
</template>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 64rem;
  min-height: 100vh;
  margin-inline: auto;
  padding: 1.5rem 1.25rem 5rem;
  gap: 2rem;
}

@media (min-width: 640px) {
  .app-container {
    padding: 2.5rem 2rem 6rem;
  }
}

@media (min-width: 1024px) {
  .app-container {
    gap: 2.5rem;
  }
}

.dashboard-main {
  display: flex;
  flex-direction: column;
  width: 100%;
  gap: 2rem;
}

@media (min-width: 1024px) {
  .dashboard-main {
    gap: 2.5rem;
  }
}
</style>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

const { t, locale } = useI18n();

const languages = [
  { code: "en", key: "language.en" },
  { code: "es", key: "language.es" },
  { code: "fr", key: "language.fr" },
];

type Theme = "light" | "dark";

const getInitialTheme = (): Theme => {
  if (typeof window === "undefined") return "light";
  const saved = window.localStorage.getItem("weather-theme") as Theme | null;
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

const theme = ref<Theme>(getInitialTheme());
const hasUserOverride = ref<boolean>(
  typeof window !== "undefined" &&
    window.localStorage.getItem("weather-theme") !== null,
);

const applyTheme = (value: Theme) => {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", value === "dark");
  document.documentElement.classList.toggle("light", value === "light");
};

const toggleTheme = () => {
  theme.value = theme.value === "dark" ? "light" : "dark";
  hasUserOverride.value = true;
  if (typeof window !== "undefined") {
    window.localStorage.setItem("weather-theme", theme.value);
  }
};

watch(theme, applyTheme, { immediate: true });

let mediaQuery: MediaQueryList | null = null;
const onSystemThemeChange = (e: MediaQueryListEvent) => {
  if (!hasUserOverride.value) {
    theme.value = e.matches ? "dark" : "light";
  }
};

onMounted(() => {
  if (typeof window !== "undefined" && window.matchMedia) {
    mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    mediaQuery.addEventListener("change", onSystemThemeChange);
  }
});

onUnmounted(() => {
  mediaQuery?.removeEventListener("change", onSystemThemeChange);
});
</script>

<template>
  <header class="header-content">
    <div class="header-brand">
      <span class="sk-label">Field Notes / Weather</span>
      <h1 class="header-title">{{ t("app.title") }}</h1>
    </div>

    <div class="header-controls">
      <div class="lang-switcher sk-raised-sm sk-press">
        <select
          v-model="locale"
          class="lang-select"
          aria-label="Language"
        >
          <option v-for="lang in languages" :key="lang.code" :value="lang.code">
            {{ t(lang.key) }}
          </option>
        </select>
      </div>

      <button
        type="button"
        role="switch"
        :aria-checked="theme === 'dark'"
        aria-label="Toggle dark theme"
        class="theme-switch sk-inset"
        @click="toggleTheme"
      >
        <span class="theme-track-icons" aria-hidden="true">
          <svg
            class="theme-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          >
            <circle cx="12" cy="12" r="4" />
            <path
              d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
            />
          </svg>
          <svg class="theme-icon" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
          </svg>
        </span>
        <span
          class="theme-thumb sk-raised-sm"
          :class="{ 'is-dark': theme === 'dark' }"
          aria-hidden="true"
        >
          <svg
            v-if="theme === 'dark'"
            class="theme-icon"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
          </svg>
          <svg
            v-else
            class="theme-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          >
            <circle cx="12" cy="12" r="4" />
            <path
              d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
            />
          </svg>
        </span>
      </button>
    </div>
  </header>
</template>

<style scoped>
.header-content {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
}

.header-brand {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.header-title {
  font-family: var(--font-display);
  font-size: 1.65rem;
  font-style: italic;
  font-weight: 400;
  line-height: 1.15;
  color: var(--fg);
}

@media (min-width: 640px) {
  .header-title {
    font-size: 1.85rem;
  }
}

.header-controls {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.lang-switcher {
  display: inline-flex;
  align-items: center;
  border-radius: 9999px;
  padding: 0.5rem 1rem;
}

.lang-select {
  background: transparent;
  color: var(--fg);
  border: none;
  font-family: var(--font-sans);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  padding-inline-end: 0.25rem;
}

.lang-select option {
  background: var(--surface);
  color: var(--fg);
}

.theme-switch {
  position: relative;
  height: 2.75rem;
  width: 5.25rem;
  flex-shrink: 0;
  cursor: pointer;
  border-radius: 9999px;
  padding: 0;
}

.theme-track-icons {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-inline: 0.75rem;
  color: var(--muted);
}

.theme-thumb {
  position: absolute;
  top: 0.25rem;
  left: 0.25rem;
  display: grid;
  height: 2.25rem;
  width: 2.25rem;
  place-items: center;
  border-radius: 9999px;
  color: var(--accent);
  transition: transform 0.3s ease;
}

.theme-thumb.is-dark {
  transform: translateX(2.5rem);
}

.theme-icon {
  width: 1.25rem;
  height: 1.25rem;
}

@media (prefers-reduced-motion: reduce) {
  .theme-thumb {
    transition: none;
  }
}
</style>

import { createApp, defineComponent, h, reactive, watch } from 'vue';
import { createPinia } from 'pinia';
import { createWeatherI18n, normalizeLocale } from './src/i18n';
import WidgetRoot from './src/components/WidgetRoot.vue';
import { useWeatherStore } from './src/stores/weather';
import type {
  CurrentWeather,
  ForecastPoint,
  SupportedLocale,
  ThemeMode,
  WeatherData,
  WeatherError,
  WeatherLocation,
  WeatherPayload,
  WeatherWidgetHandle,
  WidgetConfig,
  WidgetUpdatableProps,
} from './src/types/contract';
import './src/style.css';

export type {
  CurrentWeather,
  ForecastPoint,
  SupportedLocale,
  ThemeMode,
  WeatherData,
  WeatherError,
  WeatherLocation,
  WeatherPayload,
  WeatherWidgetHandle,
  WidgetConfig,
  WidgetUpdatableProps,
};

export function initWeatherWidget(
  config: WidgetConfig,
): WeatherWidgetHandle | null {
  const el =
    config.container ??
    (config.selector ? document.querySelector<HTMLElement>(config.selector) : null);

  if (!el) {
    console.error(
      `[WeatherWidget] Could not find mount target (${config.selector ?? 'container'}).`,
    );
    return null;
  }

  const state = reactive<{
    theme: ThemeMode;
    showForecast: boolean;
    apiUrl: string | undefined;
    wsUrl: string | undefined;
  }>({
    theme: config.theme ?? 'system',
    showForecast: config.showForecast ?? true,
    apiUrl: config.apiUrl,
    wsUrl: config.wsUrl,
  });

  const pinia = createPinia();
  const i18n = createWeatherI18n(normalizeLocale(config.locale));

  const RootWrapper = defineComponent({
    name: 'WeatherWidgetMfeRoot',
    setup() {
      return () =>
        h(WidgetRoot, {
          theme: state.theme,
          showForecast: state.showForecast,
        });
    },
  });

  const app = createApp(RootWrapper);
  app.use(pinia);
  app.use(i18n);
  app.mount(el);

  const store = useWeatherStore(pinia);
  const listeners = new Set<(payload: WeatherPayload | null) => void>();
  let unmounted = false;

  const stopWeatherWatch = watch(
    () => store.weather,
    (payload) => {
      if (unmounted) return;
      listeners.forEach((listener) => listener(payload));
      if (payload) {
        config.onWeatherUpdate?.(payload);
        el.dispatchEvent(
          new CustomEvent<WeatherPayload>('weather:update', {
            detail: payload,
            bubbles: true,
            composed: true,
          }),
        );
      }
    },
    { deep: true },
  );

  const stopConnectionWatch = watch(
    () => store.isConnected,
    (connected) => {
      if (unmounted) return;
      config.onConnectionChange?.(connected);
      el.dispatchEvent(
        new CustomEvent<{ connected: boolean }>('weather:connection', {
          detail: { connected },
          bubbles: true,
          composed: true,
        }),
      );
    },
  );

  const stopErrorWatch = watch(
    () => store.error,
    (error) => {
      if (unmounted || !error) return;
      config.onError?.(error);
      el.dispatchEvent(
        new CustomEvent<WeatherError>('weather:error', {
          detail: error,
          bubbles: true,
          composed: true,
        }),
      );
    },
  );

  store.connect({
    apiUrl: state.apiUrl,
    wsUrl: state.wsUrl,
  });

  const handle: WeatherWidgetHandle = {
    update(nextProps) {
      if (unmounted) return;

      if (nextProps.theme !== undefined) {
        state.theme = nextProps.theme;
      }

      if (nextProps.locale !== undefined) {
        i18n.global.locale.value = normalizeLocale(nextProps.locale);
      }

      if (nextProps.showForecast !== undefined) {
        state.showForecast = nextProps.showForecast;
      }

      const apiChanged =
        'apiUrl' in nextProps && nextProps.apiUrl !== state.apiUrl;
      const wsChanged = 'wsUrl' in nextProps && nextProps.wsUrl !== state.wsUrl;

      if (apiChanged || wsChanged) {
        if ('apiUrl' in nextProps) state.apiUrl = nextProps.apiUrl;
        if ('wsUrl' in nextProps) state.wsUrl = nextProps.wsUrl;
        store.connect({
          apiUrl: state.apiUrl,
          wsUrl: state.wsUrl,
        });
      }
    },

    getWeather() {
      return store.weather;
    },

    subscribe(listener) {
      listeners.add(listener);
      if (store.weather) {
        listener(store.weather);
      }
      return () => {
        listeners.delete(listener);
      };
    },

    unmount() {
      if (unmounted) return;
      unmounted = true;
      stopWeatherWatch();
      stopConnectionWatch();
      stopErrorWatch();
      listeners.clear();
      store.disconnect();
      app.unmount();
    },
  };

  return handle;
}

// Bind to window object for CDN / non-bundler usage
if (typeof window !== 'undefined') {
  (window as any).WeatherWidget = {
    init: initWeatherWidget,
  };
}

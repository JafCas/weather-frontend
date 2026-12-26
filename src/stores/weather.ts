import { defineStore } from 'pinia';
import type {
  CurrentWeather,
  ForecastPoint,
  WeatherData,
  WeatherError,
  WeatherLocation,
  WeatherPayload,
} from '../types/contract';

export type {
  CurrentWeather,
  ForecastPoint,
  WeatherData,
  WeatherError,
  WeatherLocation,
  WeatherPayload,
};

export interface ConnectOptions {
  apiUrl?: string;
  wsUrl?: string;
}

const normalizeWeatherData = (data: any): WeatherPayload | null => {
  if (!data || typeof data !== 'object') return null;

  if (data.current && typeof data.current.temperature === 'number' && Array.isArray(data.forecast)) {
    return {
      location: data.location,
      current: {
        temperature: data.current.temperature,
        windspeed: data.current.windspeed ?? 0,
        weathercode: data.current.weathercode ?? 0,
        isDay: data.current.isDay,
        observedAt: data.current.observedAt,
      },
      forecast: data.forecast,
      fetchedAt: data.fetchedAt,
      stale: data.stale,
    };
  }

  const current = data.current_weather ?? data.current ?? data;
  if (typeof current?.temperature === 'number') {
    return {
      location: data.location,
      current: {
        temperature: current.temperature,
        windspeed: current.windspeed ?? 0,
        weathercode: current.weathercode ?? 0,
      },
      forecast: Array.isArray(data.forecast) ? data.forecast : [],
      fetchedAt: data.fetchedAt,
      stale: data.stale,
    };
  }

  return null;
};

export const useWeatherStore = defineStore('weather', {
  state: () => ({
    weather: null as WeatherPayload | null,
    error: null as WeatherError | null,
    isConnected: false,
    socket: null as WebSocket | null,
    pollIntervalId: null as number | null,
    reconnectTimeoutId: null as number | null,
    shouldReconnect: false,
    activeApiUrl: null as string | null,
    activeWsUrl: null as string | null,
  }),
  actions: {
    connect(options?: ConnectOptions) {
      const apiUrl =
        options?.apiUrl ??
        (import.meta.env.VITE_WEATHER_API_URL as string | undefined);
      const wsUrl =
        options?.wsUrl ??
        (import.meta.env.VITE_WEBSOCKET_URL as string | undefined);

      // Avoid redundant reconnect if already running on the exact same target
      if (
        (this.socket || this.pollIntervalId) &&
        this.activeApiUrl === (apiUrl ?? null) &&
        this.activeWsUrl === (wsUrl ?? null)
      ) {
        return;
      }

      this.disconnect();
      this.activeApiUrl = apiUrl ?? null;
      this.activeWsUrl = wsUrl ?? null;

      if (apiUrl) {
        void this.startPolling(apiUrl);
        return;
      }

      if (!wsUrl) {
        const err: WeatherError = {
          code: 'MISSING_ENDPOINT',
          message: 'Missing VITE_WEATHER_API_URL or VITE_WEBSOCKET_URL configuration.',
        };
        this.error = err;
        console.error(err.message);
        return;
      }

      this.startWebSocket(wsUrl);
    },

    startWebSocket(wsUrl: string) {
      this.shouldReconnect = true;
      const socket = new WebSocket(wsUrl);
      this.socket = socket;

      socket.onopen = () => {
        if (this.socket !== socket) return;
        this.isConnected = true;
        this.error = null;
      };

      socket.onmessage = (event) => {
        if (this.socket !== socket) return;
        try {
          const frame = JSON.parse(event.data);
          if (frame.type === 'weather_update') {
            const normalized = normalizeWeatherData(frame.data);
            if (normalized) {
              this.weather = normalized;
              this.error = null;
            }
          } else if (frame.type === 'weather_error') {
            this.error = {
              code: frame.code || 'UPSTREAM_ERROR',
              message: frame.message || 'Weather data temporarily unavailable.',
              retryAfterMs: frame.retryAfterMs,
            };
          }
        } catch (error) {
          console.error('Failed to parse websocket message', error);
        }
      };

      socket.onerror = () => {
        if (this.socket !== socket) return;
        this.isConnected = false;
      };

      socket.onclose = () => {
        if (this.socket !== socket) return;
        this.isConnected = false;
        this.socket = null;

        if (!this.shouldReconnect) {
          return;
        }

        const retryDelayMs = this.error?.retryAfterMs ?? 5000;
        this.reconnectTimeoutId = window.setTimeout(() => {
          this.reconnectTimeoutId = null;
          if (this.shouldReconnect && this.activeWsUrl) {
            this.startWebSocket(this.activeWsUrl);
          }
        }, retryDelayMs);
      };
    },

    async startPolling(apiUrl: string) {
      if (this.pollIntervalId !== null) {
        window.clearInterval(this.pollIntervalId);
        this.pollIntervalId = null;
      }

      this.activeApiUrl = apiUrl;
      const pollIntervalMs =
        Number(import.meta.env.VITE_WEATHER_POLL_INTERVAL_MS) || 60000;

      const fetchWeather = async () => {
        try {
          const response = await fetch(apiUrl);

          if (!response.ok) {
            throw new Error(`Weather API error: ${response.status}`);
          }

          const data = await response.json();
          const normalized = normalizeWeatherData(data);

          if (normalized) {
            this.weather = normalized;
            this.isConnected = true;
            this.error = null;
          } else {
            this.error = {
              code: 'INVALID_PAYLOAD',
              message: 'Weather API returned an unexpected payload.',
            };
          }
        } catch (error) {
          this.isConnected = false;
          this.error = {
            code: 'FETCH_FAILED',
            message:
              error instanceof Error
                ? error.message
                : 'Failed to fetch weather data',
          };
          console.error('Failed to fetch weather data', error);
        }
      };

      await fetchWeather();
      if (this.activeApiUrl === apiUrl) {
        this.pollIntervalId = window.setInterval(fetchWeather, pollIntervalMs);
      }
    },

    disconnect() {
      this.shouldReconnect = false;
      this.activeApiUrl = null;
      this.activeWsUrl = null;

      if (this.reconnectTimeoutId !== null) {
        window.clearTimeout(this.reconnectTimeoutId);
        this.reconnectTimeoutId = null;
      }

      if (this.socket) {
        const closingSocket = this.socket;
        this.socket = null;
        closingSocket.close();
      }

      if (this.pollIntervalId !== null) {
        window.clearInterval(this.pollIntervalId);
        this.pollIntervalId = null;
      }

      this.isConnected = false;
    },
  },
});

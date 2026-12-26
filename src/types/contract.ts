export type ThemeMode = 'light' | 'dark' | 'system';

export type SupportedLocale = 'en' | 'es' | 'fr';

export interface WeatherLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export interface CurrentWeather {
  temperature: number;
  windspeed: number;
  weathercode: number;
  isDay?: boolean;
  observedAt?: string;
}

export interface ForecastPoint {
  time: string;
  temperature: number;
  weathercode: number;
}

export interface WeatherPayload {
  location?: WeatherLocation;
  current: CurrentWeather;
  forecast: ForecastPoint[];
  fetchedAt?: string;
  stale?: boolean;
}

/** Backwards-compatible alias for consumers importing WeatherData */
export type WeatherData = WeatherPayload;

export interface WeatherError {
  code: string;
  message: string;
  retryAfterMs?: number;
}

export interface WidgetUpdatableProps {
  theme?: ThemeMode;
  locale?: SupportedLocale;
  apiUrl?: string;
  wsUrl?: string;
  showForecast?: boolean;
}

export interface WidgetConfig extends WidgetUpdatableProps {
  selector?: string;
  container?: HTMLElement;
  onWeatherUpdate?: (payload: WeatherPayload) => void;
  onConnectionChange?: (connected: boolean) => void;
  onError?: (error: WeatherError) => void;
}

export interface WeatherWidgetHandle {
  update: (nextProps: Partial<WidgetUpdatableProps>) => void;
  getWeather: () => WeatherPayload | null;
  subscribe: (listener: (payload: WeatherPayload | null) => void) => () => void;
  unmount: () => void;
}

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { nextTick } from 'vue';
import { initWeatherWidget, type WeatherPayload } from './widget-entry';

const SAMPLE_PAYLOAD: WeatherPayload = {
  location: {
    id: 'benito-juarez-mx',
    name: 'Benito Juarez, MX',
    latitude: 19.385,
    longitude: -99.1631,
    timezone: 'America/Mexico_City',
  },
  current: {
    temperature: 23.4,
    windspeed: 11.2,
    weathercode: 1,
    observedAt: '2026-12-26T18:00:00.000Z',
  },
  forecast: [
    { time: '2026-12-26T18:00:00.000Z', temperature: 23, weathercode: 1 },
    { time: '2026-12-26T19:00:00.000Z', temperature: 24, weathercode: 0 },
  ],
  fetchedAt: '2026-12-26T18:00:00.000Z',
};

describe('initWeatherWidget MFE lifecycle & bidirectional contract', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => SAMPLE_PAYLOAD,
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    container.remove();
  });

  it('inherits theme/locale, renders forecast by default, exports data upward, reacts to update(), and cleans up on unmount()', async () => {
    const onWeatherUpdate = vi.fn();
    const customEvents: WeatherPayload[] = [];
    container.addEventListener('weather:update', (event) => {
      customEvents.push((event as CustomEvent<WeatherPayload>).detail);
    });

    const handle = initWeatherWidget({
      container,
      apiUrl: 'https://example.test/weather',
      theme: 'dark',
      locale: 'es',
      onWeatherUpdate,
    });

    expect(handle).not.toBeNull();
    // Flush initial fetch + Vue reactivity
    await new Promise((r) => setTimeout(r, 10));
    await nextTick();

    const root = container.querySelector('.weather-widget-shell');
    expect(root?.getAttribute('data-theme')).toBe('dark');
    expect(container.textContent).toContain('Pronóstico de 8 horas');
    expect(container.textContent).toContain('Condiciones en vivo');
    expect(container.querySelectorAll('.forecast-item').length).toBe(2);

    // Upward export via callback, CustomEvent, and getWeather()
    expect(onWeatherUpdate).toHaveBeenCalledTimes(1);
    expect(onWeatherUpdate.mock.calls[0][0].current.temperature).toBe(23.4);
    expect(customEvents).toHaveLength(1);
    expect(handle!.getWeather()?.current.temperature).toBe(23.4);

    // Reactive downward update without remount
    handle!.update({ theme: 'light', locale: 'fr', showForecast: false });
    await nextTick();

    expect(root?.getAttribute('data-theme')).toBe('light');
    expect(container.textContent).toContain('Conditions en direct');
    expect(container.querySelector('.forecast-list')).toBeNull();

    // Unmount cleanly removes DOM and stops updates
    handle!.unmount();
    expect(container.innerHTML).toBe('');
  });
});

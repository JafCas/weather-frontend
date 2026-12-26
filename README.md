# Weather Dashboard & Micro-Frontend (`jca-weather-frontend`)

Dual-target **Vue 3 + TypeScript + Vite** weather application:
1. **Standalone SPA (`dist/`)**: Real-time weather dashboard with theme toggle, locale switcher (`en`/`es`/`fr`), and 8-hour forecast.
2. **Self-Contained Embeddable Micro-Frontend (`dist-lib/` / npm `jca-weather-frontend`)**: Framework-agnostic widget bundling Vue 3, Pinia, and `vue-i18n` internally so React or vanilla hosts require **zero** Vue peer dependencies.

![App Screenshot](./public/screenshots/app-screenshot.png)

## Features

- **Real-Time Dual Transport**: Supports HTTP polling (`apiUrl` / `VITE_WEATHER_API_URL`) and WebSocket streaming (`wsUrl` / `VITE_WEBSOCKET_URL`) with automatic reconnect and structured error handling.
- **8-Hour Forecast Included**: Both the SPA and embedded MFE render the hero conditions card and 8-hour forecast strip (`showForecast: true` by default).
- **Scoped Theming & i18n**: Styles are strictly scoped to `.weather-widget-root[data-theme="light" | "dark" | "system"]` (never mutating host `html` or `:root`), with `en`, `es`, and `fr` translations.
- **Bidirectional Host ↔ MFE Contract**: Exposes `initWeatherWidget(config): WeatherWidgetHandle` with reactive `update(...)`, upward `onWeatherUpdate` callback + `weather:update` DOM `CustomEvent`, `subscribe()`, `getWeather()`, and clean `unmount()`.

## Embedding as a Micro-Frontend

```ts
import "jca-weather-frontend/style.css";
import { initWeatherWidget } from "jca-weather-frontend";

const handle = initWeatherWidget({
  container: document.getElementById("weather-mount")!,
  wsUrl: "wss://weather-service-287683122914.us-central1.run.app",
  theme: "light", // "light" | "dark" | "system"
  locale: "en",   // "en" | "es" | "fr"
  showForecast: true,
  onWeatherUpdate: (payload) => {
    console.log("Current temperature:", payload.current.temperature);
  },
});

// Reactively update without remounting
handle?.update({ theme: "dark", locale: "es" });

// Clean up sockets, timers, and Vue app on unmount
handle?.unmount();
```

## Local Development

### Prerequisites

- [Node.js](https://nodejs.org/) v20+ (CI uses Node 22)

### Environment Variables

Configure via `.env.local` (or `npm run backend-select`):

```bash
# Option 1: HTTP polling (takes precedence when set)
VITE_WEATHER_API_URL=https://weather-service-287683122914.us-central1.run.app/weather
VITE_WEATHER_POLL_INTERVAL_MS=60000

# Option 2: WebSocket streaming (default)
VITE_WEBSOCKET_URL=wss://weather-service-287683122914.us-central1.run.app
```

> Never place authentication secrets or bearer tokens in `VITE_*` variables; Vite statically inlines them into public client bundles.

## Scripts

- `npm run dev`: Prompts for backend selection (`scripts/switch-backend.mjs`) and starts Vite (`http://localhost:5173`).
- `npm run backend-select`: Updates `VITE_WEBSOCKET_URL` in `.env.local`.
- `npm run build`: Type-checks and builds the standalone SPA to `dist/`.
- `npm run build:lib`: Type-checks and builds the self-contained ES/UMD library + `.d.ts` + CSS to `dist-lib/`.
- `npm run test`: Runs Vitest unit tests (component + MFE lifecycle/contract tests).
- `npm run preview`: Previews the production SPA build locally.

## Release & Publishing

Pushing a SemVer tag matching `package.json` (e.g., `v1.2.0`) triggers [publish.yml](./.github/workflows/publish.yml) to verify, build, and publish `jca-weather-frontend` to npm with provenance.

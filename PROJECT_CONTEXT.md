# Project Context — Weather Frontend (`jca-weather-frontend`)

Concise, AI-oriented knowledge base for `/Users/leonelcastillo/gemini/projects/weather/frontend`. For basic setup and screenshots, see [README.md](./README.md) and the parent [SystemDescription.md](../SystemDescription.md).

## 1. Purpose & Stack

Real-time weather dashboard and embeddable weather widget displaying current conditions and an 8-hour forecast for a configured location.

- **Framework**: Vue 3 (`^3.5.32`, `<script setup lang="ts">`), TypeScript (`~6.0.2`), Vite (`^8.0.10`)
- **State**: Pinia (`^3.0.4`)
- **i18n**: `vue-i18n` (`^11.4.0`, Composition API mode, `legacy: false`)
- **Icons**: `lucide-vue-next` (`^1.0.0`)
- **Testing**: Vitest (`^4.1.5`), `@vue/test-utils` (`^2.4.8`), `jsdom`
- **Library packaging**: `vite-plugin-dts` (`^5.0.0`) — builds ES/UMD bundles + `.d.ts`

## 2. Dual-Target Architecture

The project builds **two** artifacts from the same source tree (controlled by `LIB_BUILD=true` in [vite.config.ts](./vite.config.ts)):

1. **SPA (`dist/`)**: [index.html](./index.html) → [src/main.ts](./src/main.ts) → [src/App.vue](./src/App.vue). Mounts to `#app` inside `<body class="weather-app-root">`.
2. **Self-Contained Micro-Frontend Library (`dist-lib/`)**: [widget-entry.ts](./widget-entry.ts) → [src/components/WidgetRoot.vue](./src/components/WidgetRoot.vue) (`WeatherWidget.vue` + `ForecastList.vue`) + [src/style.css](./src/style.css). Exports `initWeatherWidget(config): WeatherWidgetHandle | null` (with `update`, `getWeather`, `subscribe`, `unmount`, `weather:update` CustomEvent) and binds `window.WeatherWidget.init`. Bundles `vue`, `pinia`, and `vue-i18n` internally with framework-free public types in [src/types/contract.ts](./src/types/contract.ts) so hosts need zero Vue peer dependencies.

## 3. Directory & Module Map

- [src/App.vue](./src/App.vue): Top-level layout shell; calls `weatherStore.connect()` on mount and `disconnect()` on unmount; renders `AppHeader`, `WeatherWidget`, and `ForecastList`.
- [src/components/AppHeader.vue](./src/components/AppHeader.vue): Title, `vue-i18n` locale selector (`en`/`es`/`fr`), and light/dark theme toggle (`role="switch"`, persisted in `localStorage['weather-theme']`, falls back to `prefers-color-scheme` and listens for OS changes).
- [src/components/WeatherWidget.vue](./src/components/WeatherWidget.vue): Standalone-capable hero card (root `.weather-widget-root`). Displays city (`t('widget.city')`), connection indicator (`.online` / `.offline`), rounded temperature, wind speed pill, and condition-mapped gradient orb with Lucide icon.
- [src/components/ForecastList.vue](./src/components/ForecastList.vue): Horizontal 8-hour forecast strip. First entry (`index === 0`) uses inset active styling; remaining entries use raised capsule pills.
- [src/stores/weather.ts](./src/stores/weather.ts): Pinia store (`useWeatherStore`) managing transport, normalization, and connection state.
- [src/utils/weather.ts](./src/utils/weather.ts): `getWeatherIcon(code)` (WMO weather code → Lucide icon name) and `formatTime(isoString)`.
- [src/i18n/index.ts](./src/i18n/index.ts) & [src/i18n/locales/](./src/i18n/locales/): Translation bundles (`en.json`, `es.json`, `fr.json`). Default/fallback locale is `en`.
- [src/style.css](./src/style.css): Global and widget-scoped design tokens, light/dark themes, tactile neumorphic surfaces, and animations.
- [scripts/switch-backend.mjs](./scripts/switch-backend.mjs): Interactive CLI helper that writes `VITE_WEBSOCKET_URL` into `.env.local`.

## 4. Data Flow & API Contract

Managed centrally in [src/stores/weather.ts](./src/stores/weather.ts):

- **State**: `weather: WeatherData | null`, `isConnected: boolean`, `socket: WebSocket | null`, `pollIntervalId: number | null`.
- **Expected `WeatherData` shape**:
  - `current`: `{ temperature: number, windspeed: number, weathercode: number }`
  - `forecast`: `Array<{ time: string, temperature: number, weathercode: number }>`
- **Transport precedence in `connect()`**:
  1. **HTTP Polling** if `VITE_WEATHER_API_URL` is defined (or `apiUrl` passed to `initWeatherWidget`): polls every `VITE_WEATHER_POLL_INTERVAL_MS` (default `60000` ms), attaches `Authorization` header if `VITE_WEATHER_API_AUTH_HEADER` or `VITE_WEATHER_API_AUTH_TOKEN` is set, and normalizes payloads via `normalizeWeatherData()` (supports both `{ current, forecast }` and `{ current_weather, forecast }`).
  2. **WebSocket** fallback via `VITE_WEBSOCKET_URL`: expects JSON `{ type: 'weather_update', data: WeatherData }` and auto-reconnects 5s after `onclose`.

## 5. Styling & Coding Conventions

- **Design system**: Figma-aligned tactile/neumorphic theme (`Instrument Serif`, `DM Sans`, `DM Mono`) with light/dark CSS custom properties (`--bg`, `--surface`, `--fg`, `--muted`, `--accent`, `--sky`, `--sage`, `--sh-dark`, `--sh-light`, `--edge`, `--glow`).
- **Dual-root CSS scoping (critical)**: All tokens and shared utilities (`.sk-raised`, `.sk-raised-sm`, `.sk-inset`, `.sk-press`, `.sk-orb`, `.sk-label`, `.orb-drift`, `.pulse-soft`) in [src/style.css](./src/style.css) must remain scoped to `:root`, `.weather-app-root`, and `.weather-widget-root` so the standalone widget bundle renders identically without leaking global resets. Legacy aliases (`.glass-panel`, `.glass-item`, `--text-primary`, `--text-secondary`) are kept for backwards compatibility.
- **Accessibility & Motion**: Uses `color-scheme: light dark` (overridden by `.light`/`.dark` on `<html>`), `:focus-visible` rings, `aria-live="polite"` on weather hero, and `@media (prefers-reduced-motion: reduce)` to disable animations/transitions.
- **TypeScript strictness** ([tsconfig.app.json](./tsconfig.app.json)): Enforces `noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly`, and `noFallthroughCasesInSwitch`.

## 6. Environment Configuration

Vite env variable keys used by the frontend (configured via `.env`, `.env.local`, `.env.production`; never commit secrets):

- `VITE_WEATHER_API_URL` — Enables HTTP polling mode when set (takes precedence over WebSocket).
- `VITE_WEATHER_API_AUTH_HEADER` / `VITE_WEATHER_API_AUTH_TOKEN` — Optional `Authorization` header (raw value or Bearer token) for HTTP polling.
- `VITE_WEATHER_POLL_INTERVAL_MS` — Optional polling interval in ms (default `60000`).
- `VITE_WEBSOCKET_URL` — WebSocket endpoint used when `VITE_WEATHER_API_URL` is unset.

## 7. Workflows & Commands

Run from `/Users/leonelcastillo/gemini/projects/weather/frontend`:

- `npm run dev` — Runs interactive `scripts/switch-backend.mjs` prompt, then starts `vite --host`.
- `./node_modules/.bin/vite` — Starts Vite dev server **non-interactively** (preferred for automated/agent runs).
- `npm run build` — Runs `vue-tsc -b && vite build` → `dist/`.
- `npm run build:lib` — Runs `vue-tsc -b && LIB_BUILD=true vite build` → `dist-lib/`.
- `npm run preview` — Previews production SPA build.
- `npx vitest run` — Executes Vitest suite (`jsdom` environment configured in [vite.config.ts](./vite.config.ts)).

## 8. Release & Publishing Configuration

- **Package & Registry**: Published as `jca-weather-frontend` to the public npm registry (`https://registry.npmjs.org/`).
- **Distribution Files**: [package.json](./package.json) sets `"files": ["dist-lib"]`, exposing `./dist-lib/weather-widget.js` (ES), `./dist-lib/weather-widget.umd.cjs` (UMD), `./dist-lib/weather-widget.css`, and `./dist-lib/weather-widget.d.ts` (built via `npm run build:lib`).
- **CI Workflow** ([.github/workflows/ci.yml](./.github/workflows/ci.yml)): Runs on PRs to `main` and pushes to `main` (`npm ci`, `npm run build`, `npm run build:lib`, `npm pack --dry-run` on Node 22 with npm caching and concurrency cancellation).
- **Publish Workflow** ([.github/workflows/publish.yml](./.github/workflows/publish.yml)): Triggers on SemVer tag pushes (`v*.*.*`) or manual `workflow_dispatch` (supports `dry_run: true`). Validates tag ↔ `package.json` version parity, skips duplicate versions already on npm, builds SPA + library, and runs `npm publish --provenance --access public` using the `NPM_TOKEN` repository secret (with `id-token: write` for provenance/OIDC).
- **Release Steps**: Bump version via `npm version <patch|minor|major>` on `main` (updates `package.json`, `package-lock.json`, and creates tag `vX.Y.Z`), then `git push --follow-tags` to trigger automated npm publication.

## 9. Constraints, Known Issues & Unverified Areas

- **Unit tests**: [src/components/WeatherWidget.spec.ts](./src/components/WeatherWidget.spec.ts), [src/components/ForecastList.spec.ts](./src/components/ForecastList.spec.ts), and [widget-entry.spec.ts](./widget-entry.spec.ts) pass via `npm run test` (`vitest run`).
- **DOM hooks asserted by specs**: Preserve `.online`, `.offline`, `.forecast-item`, `.weather-widget-shell`, and existing i18n keys (`widget.city`, `widget.loading`, `widget.liveConditions`, `widget.wind`, `forecast.title`, `forecast.waiting`) when editing components.
- **Bundle size**: [src/utils/weatherIcons.ts](./src/utils/weatherIcons.ts) uses explicit tree-shaken `lucide-vue-next` icon imports (~75 kB gzipped self-contained ES bundle including Vue 3, Pinia, and `vue-i18n`).
- **Single-location scope**: City name is static in i18n locale files (`widget.city`); multi-city switching and °C/°F conversion are not implemented in the store or backend contract.
- **Unverified / External**: `NPM_TOKEN` secret must be configured in GitHub repository settings (`JafCas/weather-frontend`) for automated tag-based publishing; backend implementation resides in `../backend`.

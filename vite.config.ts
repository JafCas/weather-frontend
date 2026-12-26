/// <reference types="vitest" />
import { defineConfig } from "vitest/config";
import vue from "@vitejs/plugin-vue";
import dts from "vite-plugin-dts";
import { resolve } from "path";

// https://vitejs.dev/config/
export default defineConfig(() => {
  const isLib = process.env.LIB_BUILD === "true";

  return {
    define: isLib
      ? {
          "process.env.NODE_ENV": JSON.stringify("production"),
        }
      : undefined,
    plugins: [
      vue(),
      ...(isLib
        ? [
            dts({
              insertTypesEntry: true,
              tsconfigPath: "./tsconfig.app.json",
            }),
          ]
        : []),
    ],
    build: isLib
      ? {
          lib: {
            entry: resolve(__dirname, "widget-entry.ts"),
            name: "WeatherWidget",
            fileName: "weather-widget",
            formats: ["es" as const, "umd" as const],
          },
          // Self-contained MFE bundle: vue, pinia, and vue-i18n are bundled inside
          // so React or vanilla hosts have zero framework peer dependencies.
          rollupOptions: {
            external: [],
          },
          outDir: "dist-lib",
        }
      : {
          // Standard SPA build
          outDir: "dist",
        },
    test: {
      environment: "jsdom",
    },
  };
});

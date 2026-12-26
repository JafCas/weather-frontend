import type { Component } from "vue";
import {
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Loader2,
  Snowflake,
  Sun,
} from "lucide-vue-next";
import { getWeatherIcon } from "./weather";

const WEATHER_ICON_MAP: Record<string, Component> = {
  Sun,
  CloudSun,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  Snowflake,
  CloudLightning,
};

export const getWeatherIconComponent = (code: number): Component => {
  const iconName = getWeatherIcon(code);
  return WEATHER_ICON_MAP[iconName] || Sun;
};

export { Loader2 };

import { createI18n } from 'vue-i18n';
import en from './locales/en.json';
import es from './locales/es.json';
import fr from './locales/fr.json';

import type { SupportedLocale } from '../types/contract';
export type { SupportedLocale };

const SUPPORTED_LOCALES: ReadonlyArray<SupportedLocale> = ['en', 'es', 'fr'];

export function normalizeLocale(locale?: string): SupportedLocale {
  if (!locale) return 'en';
  const short = locale.toLowerCase().slice(0, 2) as SupportedLocale;
  return SUPPORTED_LOCALES.includes(short) ? short : 'en';
}

export function createWeatherI18n(initialLocale: SupportedLocale = 'en') {
  return createI18n({
    legacy: false,
    locale: normalizeLocale(initialLocale),
    fallbackLocale: 'en',
    messages: {
      en,
      es,
      fr,
    },
  });
}

const i18n = createWeatherI18n('en');

export default i18n;

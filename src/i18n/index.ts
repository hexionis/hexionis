import tr from './tr.json';
import en from './en.json';

export type Locale = 'tr' | 'en';

// Türkçe kaynak dildir: anahtarlar tr.json'dan gelir.
export type UiKey = keyof typeof tr;

const ui: Record<Locale, Partial<Record<UiKey, string>>> = { tr, en };

/** Astro.currentLocale değerini desteklenen bir dile çevirir. */
export function toLocale(value: string | undefined): Locale {
  return value === 'en' ? 'en' : 'tr';
}

/** Eksik çeviri build'i durdurmaz: uyarı verir ve Türkçe metni gösterir. */
export function useTranslations(locale: Locale) {
  return (key: UiKey): string => {
    const value = ui[locale][key];
    if (value !== undefined) return value;
    console.warn(`[i18n] "${key}" için "${locale}" çevirisi yok, Türkçe metin gösteriliyor.`);
    return tr[key];
  };
}

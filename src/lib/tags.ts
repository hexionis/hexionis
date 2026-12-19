// Etiketler ve onları taşıyan projeler. Etiketler iki dilde aynıdır (adreslerde kullanılan kısa ad).
import { getRelativeLocaleUrl } from 'astro:i18n';
import type { Locale } from '../i18n';
import { getProjects, type LocalizedProject } from './projects';

export const tagUrl = (locale: Locale, tag: string) => getRelativeLocaleUrl(locale, `tags/${tag}/`);

/** Etiket → projeler (son güncellenen önce). */
export async function getTags(locale: Locale): Promise<Map<string, LocalizedProject[]>> {
  const tags = new Map<string, LocalizedProject[]>();
  for (const project of await getProjects(locale)) {
    for (const tag of project.entry.data.tags) tags.set(tag, [...(tags.get(tag) ?? []), project]);
  }
  return tags;
}

// Proje içeriğini dile göre birleştirir: TR dosyası bütün alanları, EN dosyası yalnızca çevrilen metinleri taşır.
import { getCollection, type CollectionEntry } from 'astro:content';
import { getRelativeLocaleUrl } from 'astro:i18n';
import type { Locale } from '../i18n';
import type { ProjectSummary } from './content';

export interface LocalizedProject {
  entry: CollectionEntry<'projects'>;
  translation?: CollectionEntry<'projectsEn'>;
  // Metnin gerçekte hangi dilde olduğu (EN çevirisi yoksa 'tr')
  lang: Locale;
  title: string;
  summary: string;
}

export const projectUrl = (locale: Locale, id: string) => getRelativeLocaleUrl(locale, `projects/${id}/`);

/** Güncellenme tarihine göre (yeniden eskiye) sıralı projeler. */
export async function getProjects(locale: Locale): Promise<LocalizedProject[]> {
  const [entries, translations] = await Promise.all([getCollection('projects'), getCollection('projectsEn')]);
  const byId = new Map(entries.map((e) => [e.id, e]));
  // Karşılığı olmayan EN dosyası şemada yakalanamaz; burada build durdurulur.
  for (const t of translations) {
    if (!byId.has(t.id)) throw new Error(`projects/${t.id}/en.mdx var ama projects/${t.id}/tr.mdx yok`);
  }
  const en = new Map(translations.map((t) => [t.id, t]));
  return entries
    .map((entry) => {
      const translation = locale === 'en' ? en.get(entry.id) : undefined;
      const text = translation?.data ?? entry.data;
      return { entry, translation, lang: translation ? 'en' : 'tr', title: text.title, summary: text.summary } satisfies LocalizedProject;
    })
    .sort((a, b) => b.entry.data.updated.getTime() - a.entry.data.updated.getTime());
}

export function toSummary(locale: Locale, p: LocalizedProject): ProjectSummary {
  const { data } = p.entry;
  return {
    slug: p.entry.id,
    href: projectUrl(locale, p.entry.id),
    title: p.title,
    summary: p.summary,
    lang: p.lang,
    kind: data.kind,
    status: data.status,
    tags: data.tags,
    cover: data.cover,
    updated: data.updated,
  };
}

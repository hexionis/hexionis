// Notları dile göre birleştirir: TR dosyası başlık ve tarihi, EN dosyası yalnızca başlığın çevirisini taşır.
import { getCollection, type CollectionEntry } from 'astro:content';
import { getRelativeLocaleUrl } from 'astro:i18n';
import type { Locale } from '../i18n';
import type { NoteSummary } from './content';
import type { LocalizedProject } from './projects';

export interface LocalizedNote {
  entry: CollectionEntry<'notes'>;
  translation?: CollectionEntry<'notesEn'>;
  // Not kimliği "<proje>/<not>" biçimindedir
  projectId: string;
  slug: string;
  lang: Locale;
  title: string;
}

/** Tarihe göre (yeniden eskiye) sıralı notlar. */
export async function getNotes(locale: Locale): Promise<LocalizedNote[]> {
  const [entries, translations, projects] = await Promise.all([
    getCollection('notes'),
    getCollection('notesEn'),
    getCollection('projects'),
  ]);
  // Şemanın yakalayamadığı eşleşme hataları burada build'i durdurur.
  const projectIds = new Set(projects.map((p) => p.id));
  const ids = new Set(entries.map((e) => e.id));
  for (const t of translations) {
    if (!ids.has(t.id)) throw new Error(`notes/${t.id}.en.mdx var ama notes/${t.id}.tr.mdx yok`);
  }
  const en = new Map(translations.map((t) => [t.id, t]));
  return entries
    .map((entry) => {
      const [projectId, slug] = entry.id.split('/');
      if (!projectIds.has(projectId)) throw new Error(`notes/${entry.id}: projects/${projectId}/tr.mdx yok`);
      const translation = locale === 'en' ? en.get(entry.id) : undefined;
      return {
        entry,
        translation,
        projectId,
        slug,
        lang: translation ? 'en' : 'tr',
        title: (translation?.data ?? entry.data).title,
      } satisfies LocalizedNote;
    })
    .sort((a, b) => b.entry.data.date.getTime() - a.entry.data.date.getTime());
}

export const noteUrl = (locale: Locale, note: LocalizedNote) =>
  getRelativeLocaleUrl(locale, `projects/${note.projectId}/notes/${note.slug}/`);

/** Not listesi satırı. Proje verilirse adı da gösterilir (ana sayfa). */
export function toNoteSummary(locale: Locale, note: LocalizedNote, project?: LocalizedProject): NoteSummary {
  return {
    href: noteUrl(locale, note),
    title: note.title,
    lang: note.lang,
    date: note.entry.data.date,
    project: project?.title,
    projectLang: project?.lang,
  };
}

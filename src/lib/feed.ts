// RSS akışı (PLAN 6, Faz 5 / Adım 2): her dilde proje notları, yeniden eskiye.
import rss from '@astrojs/rss';
import { useTranslations, type Locale } from '../i18n';
import { getNotes, noteUrl } from './notes';
import { getProjects } from './projects';

/** MDX gövdesinden düz metin özet: içe aktarmalar, bileşenler ve Markdown işaretleri atılır. */
export function excerpt(body: string | undefined, max = 280): string {
  if (!body) return '';
  const text = body
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    // içe/dışa aktarma satırları, bileşenler (<Mermaid …/>), başlıklar, kod blokları ve tablolar özete girmez
    .filter((block) => block && !/^(import|export)\s/.test(block) && !/^[<#`|]/.test(block))
    .join(' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1') // bağlantı ve görsel → metni
    .replace(/[*_`~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > max ? `${text.slice(0, max).replace(/\s\S*$/, '')}…` : text;
}

/** Akışın adresi: TR kökte, EN /en/ altında. */
export const feedPath = (locale: Locale) => (locale === 'en' ? '/en/rss.xml' : '/rss.xml');

export async function notesFeed(locale: Locale, site: URL) {
  const t = useTranslations(locale);
  const [notes, projects] = await Promise.all([getNotes(locale), getProjects(locale)]);
  const projectById = new Map(projects.map((p) => [p.entry.id, p]));
  return rss({
    title: t('rss.title'),
    description: t('rss.description'),
    // Kanal bağlantısı o dilin ana sayfası; öğe adresleri alan adına göre çözülür.
    site: new URL(locale === 'en' ? '/en/' : '/', site),
    trailingSlash: true,
    xmlns: { atom: 'http://www.w3.org/2005/Atom' },
    // Doğrulayıcılar akışın kendi adresini ister (atom:link rel="self").
    customData: [
      `<language>${locale === 'tr' ? 'tr-TR' : 'en-US'}</language>`,
      `<atom:link href="${new URL(feedPath(locale), site)}" rel="self" type="application/rss+xml"/>`,
    ].join(''),
    items: notes.map((note) => {
      const project = projectById.get(note.projectId);
      const summary = excerpt((note.translation ?? note.entry).body);
      return {
        title: note.title,
        link: noteUrl(locale, note),
        pubDate: note.entry.data.date,
        categories: project ? [project.title] : [],
        description: [project && `${t('rss.project')}: ${project.title}.`, summary].filter(Boolean).join(' '),
      };
    }),
  });
}

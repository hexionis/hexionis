// Paylaşım görselleri: /og/site.png, /og/projects/<ad>.png, /og/projects/<ad>/notes/<not>.png
// (EN için /og/en/... önekiyle). Her sayfa Base'in `image` özelliğiyle kendi görselini gösterir.
import type { APIRoute, GetStaticPaths } from 'astro';
import { useTranslations, type Locale } from '../../i18n';
import { getNotes } from '../../lib/notes';
import { ogImage, type OgText } from '../../lib/og';
import { getProjects } from '../../lib/projects';

export const getStaticPaths = (async () => {
  const paths: { params: { path: string }; props: OgText }[] = [];
  for (const locale of ['tr', 'en'] satisfies Locale[]) {
    const t = useTranslations(locale);
    const prefix = locale === 'en' ? 'en/' : '';
    const [projects, notes] = await Promise.all([getProjects(locale), getNotes(locale)]);
    paths.push({ params: { path: `${prefix}site` }, props: { label: t('og.site'), title: 'Hexionis', text: t('site.description') } });
    for (const p of projects) {
      paths.push({
        params: { path: `${prefix}projects/${p.entry.id}` },
        props: { label: `${t('og.project')} · ${t(`kind.${p.entry.data.kind}`)}`, title: p.title, text: p.summary },
      });
    }
    const byId = new Map(projects.map((p) => [p.entry.id, p]));
    for (const n of notes) {
      paths.push({
        params: { path: `${prefix}projects/${n.projectId}/notes/${n.slug}` },
        props: { label: `${t('og.note')} · ${n.entry.data.date.toISOString().slice(0, 10)}`, title: n.title, text: byId.get(n.projectId)?.title },
      });
    }
  }
  return paths;
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) =>
  new Response(new Uint8Array(await ogImage(props as OgText)), { headers: { 'Content-Type': 'image/png' } });

// Parça kayıtları ve kullanıldıkları projeler (PLAN 5.3).
import { getCollection, type CollectionEntry } from 'astro:content';
import { getRelativeLocaleUrl } from 'astro:i18n';
import type { Locale } from '../i18n';
import { getProjects, type LocalizedProject } from './projects';

export interface PartWithUsage {
  entry: CollectionEntry<'parts'>;
  // Parçayı teknoloji ya da malzeme listesinde kullanan projeler (son güncellenen önce)
  projects: LocalizedProject[];
}

export const partUrl = (locale: Locale, id: string) => getRelativeLocaleUrl(locale, `parts/${id}/`);

/** Ada göre sıralı parçalar, kullanıldıkları projelerle. */
export async function getParts(locale: Locale): Promise<PartWithUsage[]> {
  const [parts, projects] = await Promise.all([getCollection('parts'), getProjects(locale)]);
  return parts
    .map((entry) => ({
      entry,
      projects: projects.filter(({ entry: { data } }) =>
        [...data.tech, ...data.materials].some((item) => 'part' in item && item.part.id === entry.id),
      ),
    }))
    .sort((a, b) => a.entry.data.name.localeCompare(b.entry.data.name, 'en'));
}

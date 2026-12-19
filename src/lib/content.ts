// Ana sayfadaki kart ve listelerin beklediği alanlar. Değerler PLAN bölüm 5 ile aynı;
// Faz 3'te içerik koleksiyonlarının şemasından türetilecek.
import type { ImageMetadata } from 'astro';
import type { Locale } from '../i18n';

export type ProjectKind = 'software' | 'hardware' | 'both';
export type ProjectStatus = 'idea' | 'planned' | 'in-progress' | 'done' | 'abandoned';

export interface ProjectSummary {
  slug: string;
  href: string;
  title: string;
  summary: string;
  // Başlık ve özetin dili (EN sayfasında çeviri yoksa 'tr')
  lang?: Locale;
  kind: ProjectKind;
  status: ProjectStatus;
  tags: string[];
  cover?: ImageMetadata;
  updated: Date;
}

export interface NoteSummary {
  href: string;
  title: string;
  // Başlığın dili (EN sayfasında çeviri yoksa 'tr')
  lang?: Locale;
  date: Date;
  // Proje adı: proje sayfasının kendi not listesinde gösterilmez
  project?: string;
  projectLang?: Locale;
}

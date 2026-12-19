// İçerik şemaları (PLAN bölüm 5). Şemaya uymayan bir dosya build'i durdurur.
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { existsSync } from 'node:fs';

// Örnek içerik (`ornek-` ile başlayan proje klasörleri ve parça dosyaları) canlıya çıkmaz:
// Workers Builds `main` branch'inde build alırken dışarıda bırakılır. Yerelde ve önizlemelerde görünür.
const excludeExamples = process.env.WORKERS_CI_BRANCH === 'main';
const examples = (...negations: string[]) => (excludeExamples ? negations : []);

// Adlar: küçük harf, rakam ve tire (adreslerde kullanılır)
const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'küçük harf, rakam ve tire olmalı');

// Klasör adı proje kimliğidir: projects/<ad>/tr.mdx → "<ad>"
const projectId = ({ entry }: { entry: string }) => entry.split('/')[0];
// Not kimliği: projects/<ad>/notes/<tarih>-<ad>.tr.mdx → "<ad>/<tarih>-<ad>"
const noteId = ({ entry }: { entry: string }) => {
  const [project, , file] = entry.split('/');
  return `${project}/${file.replace(/\.(tr|en)\.mdx$/, '')}`;
};

// Parça referansı: Astro geçersiz referansı yalnızca günlüğe yazar, build'i durdurmaz.
// Bu yüzden kaydın var olduğu (ve canlıda dışarıda bırakılmadığı) burada denetlenir.
const partRef = slug
  .refine((id) => existsSync(`./src/content/parts/${id}.yaml`) && !(excludeExamples && id.startsWith('ornek-')), {
    error: (issue) => `parts/${String(issue.input)}.yaml kaydı yok`,
  })
  .pipe(reference('parts'));
const registryRef = z.strictObject({ part: partRef });
const techItem = z.union([registryRef, z.strictObject({ name: z.string(), link: z.url().optional() })]);
const qty = z.number().int().positive();
const price = z.string().optional(); // isteğe bağlı, yazıldığı gibi gösterilir ("₺120")
const material = z.union([
  z.strictObject({ part: partRef, qty, price }),
  z.strictObject({ name: z.string(), qty, link: z.url().optional(), price }),
]);

// Proje ana dosyası (tr.mdx): metinler ve ortak alanların tamamı
const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: ['*/tr.mdx', ...examples('!ornek-*')], generateId: projectId }),
  schema: ({ image }) =>
    z
      .strictObject({
        title: z.string(),
        summary: z.string(),
        kind: z.enum(['software', 'hardware', 'both']),
        status: z.enum(['idea', 'planned', 'in-progress', 'done', 'abandoned']),
        started: z.coerce.date(),
        updated: z.coerce.date(),
        tags: z.array(slug).default([]),
        cover: image().optional(),
        repo: z.url().optional(),
        tech: z.array(techItem).default([]),
        materials: z.array(material).default([]),
      })
      .refine((p) => p.updated >= p.started, { message: 'updated, started tarihinden önce olamaz', path: ['updated'] }),
});

// Projenin İngilizce çevirisi (en.mdx): yalnızca metinler. Ortak alan yazılırsa build durur.
const projectsEn = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: ['*/en.mdx', ...examples('!ornek-*')], generateId: projectId }),
  schema: z.strictObject({ title: z.string(), summary: z.string() }),
});

const notes = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: ['*/notes/*.tr.mdx', ...examples('!ornek-*')], generateId: noteId }),
  schema: z.strictObject({ title: z.string(), date: z.coerce.date() }),
});

const notesEn = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: ['*/notes/*.en.mdx', ...examples('!ornek-*')], generateId: noteId }),
  schema: z.strictObject({ title: z.string() }),
});

// Ortak parça ve teknoloji kayıtları (parts/<id>.yaml). `id` dosya adıyla aynı olmalı.
const parts = defineCollection({
  loader: glob({
    base: './src/content/parts',
    pattern: ['*.yaml', ...examples('!ornek-*')],
    generateId: ({ entry, data }) => {
      const file = entry.replace(/\.yaml$/, '');
      if (data.id !== file) throw new Error(`parts/${entry}: id "${String(data.id)}" dosya adıyla ("${file}") aynı olmalı`);
      return file;
    },
  }),
  schema: z.strictObject({
    id: slug,
    name: z.string(),
    type: z.string(),
    link: z.url().optional(),
    datasheet: z.url().optional(),
  }),
});

export const collections = { projects, projectsEn, notes, notesEn, parts };

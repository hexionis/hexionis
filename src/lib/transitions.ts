// Proje kartından proje sayfasına paylaşılan öğe geçişi (PLAN 2.3.4).
// Kart ve proje sayfası (Faz 3) aynı adları buradan alır; adlar bir sayfada tekil olmalıdır.
export function projectTransitionNames(slug: string) {
  return {
    title: `project-title-${slug}`,
    cover: `project-cover-${slug}`,
  };
}

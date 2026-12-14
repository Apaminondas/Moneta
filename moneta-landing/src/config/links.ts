/**
 * Centraliza os links externos do portfólio e case study Moneta.
 * Preencha as URLs abaixo ao publicar repositório, demo e perfis profissionais;
 * botões e links não configurados exibem estado pendente honesto sem links quebrados.
 */
export const SITE_LINKS = {
  githubRepoUrl: "https://github.com/Apaminondas/Moneta",
  dashboardLiveUrl: "https://moneta-daashboard.vercel.app/",
  linkedinUrl: "https://www.linkedin.com/in/apaminondas-de-moura-lima-neto-55606a300/",
  contactEmail: "",
  resumeUrl: "",
  otherProjectsUrl: "",
} as const

export function hasConfiguredUrl(url: string): boolean {
  return url.trim().length > 0
}

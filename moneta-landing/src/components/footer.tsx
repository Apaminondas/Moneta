import { scrollToSection } from "@/lib/gsap"
import { useLanguage } from "@/lib/i18n"
import { GitHubCta } from "./github-action"
import { MonetaBrand } from "./moneta-brand"

export function Footer() {
  const { tx } = useLanguage()

  const footerLinks = [
    { label: tx("Problema", "Problem"), href: "#problema" },
    { label: tx("Decisões", "Decisions"), href: "#decisoes" },
    { label: tx("API & Segurança", "API & Security"), href: "#endpoints" },
    { label: "Stack", href: "#stack" },
    { label: tx("Resultados", "Results"), href: "#resultados" },
  ]

  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault()
    scrollToSection(href, 74)
    window.history.replaceState(null, "", href)
  }

  return (
    <footer id="github" className="scroll-mt-20 border-t border-border bg-card/40">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center">
        <div className="space-y-1.5">
          <MonetaBrand />
          <p className="text-xs text-muted-foreground">
            {tx(
              "API REST Spring Boot 3.5 + Dashboard Next.js 16 (BFF zero-token) + PostgreSQL 16",
              "Spring Boot 3.5 REST API + Next.js 16 Dashboard (zero-token BFF) + PostgreSQL 16"
            )}
          </p>
        </div>

        <ul className="flex flex-wrap items-center gap-5">
          {footerLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={(e) => handleAnchor(e, link.href)}
                className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <GitHubCta variant="footer" label={tx("Repositório GitHub", "GitHub Repository")} />
          </li>
        </ul>

        <p className="font-mono text-xs text-muted-foreground">© 2026 Moneta · MIT</p>
      </div>
    </footer>
  )
}

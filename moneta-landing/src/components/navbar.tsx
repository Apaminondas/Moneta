import { useRef, useState } from "react"
import { ExternalLink, Globe, Menu, Monitor, X } from "lucide-react"
import { gsap, ScrollTrigger, scrollToSection, useGSAP } from "@/lib/gsap"
import { hasConfiguredUrl, SITE_LINKS } from "@/config/links"
import { useLanguage } from "@/lib/i18n"
import { GitHubCta } from "./github-action"
import { MonetaBrand } from "./moneta-brand"
import { ThemeToggle } from "./theme-toggle"

const NAV_LINKS = [
  { labelPt: "Solução", labelEn: "Solution", href: "#preview" },
  { labelPt: "Problema", labelEn: "Problem", href: "#problema" },
  { labelPt: "Decisões", labelEn: "Decisions", href: "#decisoes" },
  { labelPt: "Stack", labelEn: "Stack", href: "#stack" },
  { labelPt: "API & Segurança", labelEn: "API & Security", href: "#endpoints" },
  { labelPt: "Resultados", labelEn: "Results", href: "#resultados" },
] as const

// Mapeia cada seção na ordem exata do DOM para sua aba correspondente no cabeçalho
const SECTION_TO_NAV: ReadonlyArray<{ selector: string; navHref: string }> = [
  { selector: "#preview", navHref: "#preview" },
  { selector: "#problema", navHref: "#problema" },
  { selector: "#decisoes", navHref: "#decisoes" },
  { selector: "#stack", navHref: "#stack" },
  { selector: "#endpoints", navHref: "#endpoints" },
  { selector: "#arquitetura", navHref: "#endpoints" },
  { selector: "#resultados", navHref: "#resultados" },
  { selector: "#contato", navHref: "#resultados" },
]

export function Navbar() {
  const { locale, setLocale, tx } = useLanguage()
  const liveDashboardReady = hasConfiguredUrl(SITE_LINKS.dashboardLiveUrl)
  const headerRef = useRef<HTMLElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const activeHrefRef = useRef<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeHref, setActiveHref] = useState<string | null>(null)
  const [scrolled, setScrolled] = useState(false)

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia()

      // Barra de progresso ligada diretamente ao scroll da página
      if (progressBarRef.current) {
        gsap.set(progressBarRef.current, { scaleX: 0, transformOrigin: "left center" })
        mm.add("(prefers-reduced-motion: no-preference)", () => {
          gsap.to(progressBarRef.current, {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: document.documentElement,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.12,
            },
          })
        })
      }

      ScrollTrigger.create({
        start: 16,
        onEnter: () => setScrolled(true),
        onLeaveBack: () => setScrolled(false),
      })

      const syncActiveSection = () => {
        const triggerY = Math.max(112, Math.round(window.innerHeight * 0.28))
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight

        if (maxScroll > 0 && window.scrollY >= maxScroll - 36) {
          if (activeHrefRef.current !== "#resultados") {
            activeHrefRef.current = "#resultados"
            setActiveHref("#resultados")
          }
          return
        }

        let nextActive: string | null = null
        for (const item of SECTION_TO_NAV) {
          const el = document.querySelector(item.selector)
          if (!el) continue
          if (el.getBoundingClientRect().top <= triggerY) {
            nextActive = item.navHref
          }
        }

        if (activeHrefRef.current !== nextActive) {
          activeHrefRef.current = nextActive
          setActiveHref(nextActive)
        }
      }

      ScrollTrigger.create({
        trigger: document.documentElement,
        start: "top top",
        end: "max",
        refreshPriority: -2,
        onUpdate: syncActiveSection,
        onRefresh: syncActiveSection,
      })

      syncActiveSection()

      return () => mm.revert()
    },
    { scope: headerRef }
  )

  const handleNavClick = contextSafe((e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault()
    setMobileOpen(false)
    if (href === "#") {
      scrollToSection(0, 0)
      window.history.replaceState(null, "", window.location.pathname)
      return
    }
    scrollToSection(href, 74)
    window.history.replaceState(null, "", href)
  })

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-200 backdrop-blur-md ${
        scrolled
          ? "border-border bg-background/95 shadow-sm"
          : "border-border/60 bg-background/85"
      }`}
    >
      <nav
        aria-label={tx("Navegação principal", "Main navigation")}
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6"
      >
        <a
          href="#"
          onClick={(e) => handleNavClick(e, "#")}
          className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <MonetaBrand />
        </a>

        <ul className="hidden items-center gap-1.5 md:flex">
          {NAV_LINKS.map((link) => {
            const isActive = activeHref === link.href
            const label = locale === "en" ? link.labelEn : link.labelPt
            return (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  aria-current={isActive ? "true" : undefined}
                  className={`inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    isActive
                      ? "bg-primary/15 text-primary"
                      : "text-muted-foreground hover:bg-secondary/75 hover:text-foreground"
                  }`}
                >
                  {label}
                </a>
              </li>
            )
          })}
        </ul>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label={tx("Selecionar idioma", "Select language")}
            className="inline-flex h-9 items-center gap-0.5 rounded-lg border border-border bg-secondary/70 p-0.5"
          >
            <Globe size={13} className="ml-1.5 mr-0.5 hidden text-muted-foreground sm:block" aria-hidden="true" />
            <button
              id="landing-lang-pt-btn"
              type="button"
              onClick={() => setLocale("pt")}
              aria-pressed={locale === "pt"}
              aria-label="Português"
              className={`h-full rounded-md px-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                locale === "pt"
                  ? "border border-border bg-card text-foreground shadow-xs"
                  : "border border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              PT
            </button>
            <button
              id="landing-lang-en-btn"
              type="button"
              onClick={() => setLocale("en")}
              aria-pressed={locale === "en"}
              aria-label="English"
              className={`h-full rounded-md px-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                locale === "en"
                  ? "border border-border bg-card text-foreground shadow-xs"
                  : "border border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              EN
            </button>
          </div>

          <ThemeToggle />
          {liveDashboardReady ? (
            <a
              href={SITE_LINKS.dashboardLiveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-lg border border-border bg-secondary/75 px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:inline-flex"
            >
              <Monitor size={14} className="text-primary" />
              {tx("Demo ao vivo", "Live Demo")}
              <ExternalLink size={12} className="text-muted-foreground" />
            </a>
          ) : (
            <a
              href="#preview"
              onClick={(e) => handleNavClick(e, "#preview")}
              className="hidden items-center gap-1.5 rounded-lg border border-border bg-secondary/75 px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:inline-flex"
            >
              <Monitor size={14} className="text-primary" />
              Dashboard
            </a>
          )}
          <GitHubCta variant="navbar" label="GitHub" className="hidden sm:inline-flex" />

          <button
            type="button"
            aria-label={mobileOpen ? tx("Fechar menu", "Close menu") : tx("Abrir menu", "Open menu")}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-secondary/70 text-foreground transition-colors hover:bg-secondary md:hidden"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {/* Hairline de telemetria ligada ao ScrollTrigger (GPU transform scaleX) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden bg-transparent"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full bg-primary/85 will-change-transform"
          style={{ transform: "scaleX(0)", transformOrigin: "left center" }}
        />
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-card px-4 py-3 md:hidden">
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = activeHref === link.href
              const label = locale === "en" ? link.labelEn : link.labelPt
              return (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.href)}
                    className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-primary/15 text-primary"
                        : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
                    }`}
                  >
                    {label}
                  </a>
                </li>
              )
            })}
          </ul>
          <div className="mt-3 flex flex-col gap-2">
            {liveDashboardReady ? (
              <a
                href={SITE_LINKS.dashboardLiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-secondary/80 px-4 py-2.5 text-sm font-medium text-foreground"
              >
                <Monitor size={15} className="text-primary" />
                {tx("Abrir Demo ao Vivo", "Open Live Demo")}
                <ExternalLink size={14} className="text-muted-foreground" />
              </a>
            ) : (
              <a
                href="#preview"
                onClick={(e) => handleNavClick(e, "#preview")}
                className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-secondary/80 px-4 py-2.5 text-sm font-medium text-foreground"
              >
                <Monitor size={15} className="text-primary" />
                {tx("Exibição Visual da Dashboard", "Visual Dashboard Showcase")}
              </a>
            )}
            <GitHubCta
              variant="hero"
              label={tx("Código no GitHub", "Code on GitHub")}
              className="w-full"
              onAfterClick={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}
    </header>
  )
}

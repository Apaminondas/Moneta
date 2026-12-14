import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { ExternalLink, Maximize2, Minimize2, Monitor, X, ZoomIn, ZoomOut } from "lucide-react"
import previewMoneta from "@/assets/preview-moneta.png"
import { hasConfiguredUrl, SITE_LINKS } from "@/config/links"
import { Flip, gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap"
import { useLanguage } from "@/lib/i18n"

type FocusLensId = "all" | "kpis" | "charts" | "security"

interface FocusLens {
  id: FocusLensId
  label: string
  caption: string
  box?: { left: string; top: string; width: string; height: string }
}

function getFocusLenses(tx: (pt: string, en: string) => string): FocusLens[] {
  return [
    {
      id: "all",
      label: tx("Visão Completa", "Full View"),
      caption: tx(
        "Tela Visão Geral em Next.js 16 consumindo agregações reais da API Spring Boot via proxy BFF /bff/*.",
        "Overview screen in Next.js 16 consuming real Spring Boot API aggregations through the /bff/* proxy."
      ),
    },
    {
      id: "kpis",
      label: tx("KPIs BigDecimal", "BigDecimal KPIs"),
      caption: tx(
        "Receita, Poupança, Despesas e Resultado calculados em BigDecimal + NUMERIC(19,2) no PostgreSQL 16.",
        "Revenue, Savings, Expenses, and Net Result computed with BigDecimal + NUMERIC(19,2) in PostgreSQL 16."
      ),
      box: { left: "19%", top: "17.5%", width: "79%", height: "20.5%" },
    },
    {
      id: "charts",
      label: tx("Fluxo & Categorias", "Cash Flow & Categories"),
      caption: tx(
        "Série histórica de 12 meses e rateio real por centro de custo (R$ 315.524,46) protegidos contra N+1.",
        "12-month historical series and real cost-center breakdown (R$ 315,524.46) protected against N+1 queries."
      ),
      box: { left: "19%", top: "40.5%", width: "79%", height: "56.5%" },
    },
    {
      id: "security",
      label: tx("BFF & Readonly", "BFF & Read-only"),
      caption: tx(
        "Modo demonstração ativo com JWT mantido apenas em RAM no servidor e escrita bloqueada também na API.",
        "Demo mode active with the JWT kept strictly in server RAM and write operations also blocked at the API."
      ),
      box: { left: "18.5%", top: "0.8%", width: "80.5%", height: "7.5%" },
    },
  ]
}

export function DashboardShowcase({ highlighted }: { highlighted?: boolean }) {
  const { tx } = useLanguage()
  const focusLenses = useMemo(() => getFocusLenses(tx), [tx])
  const rootRef = useRef<HTMLDivElement>(null)
  const showcaseRef = useRef<HTMLDivElement>(null)
  const lensHighlightRef = useRef<HTMLDivElement>(null)
  const captionRef = useRef<HTMLParagraphElement>(null)
  const pillFlipStateRef = useRef<Flip.FlipState | null>(null)
  const lightboxFlipStateRef = useRef<Flip.FlipState | null>(null)

  const [activeLens, setActiveLens] = useState<FocusLensId>("all")
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [zoomed, setZoomed] = useState(false)

  const currentLens = focusLenses.find((item) => item.id === activeLens) ?? focusLenses[0]
  const liveUrlReady = hasConfiguredUrl(SITE_LINKS.dashboardLiveUrl)

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia()
      const el = showcaseRef.current
      if (!el) return

      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          el,
          { scale: 0.965, y: 24 },
          {
            scale: 1,
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "clamp(top bottom)",
              end: "clamp(top 28%)",
              scrub: 0.65,
            },
          }
        )
      })

      return () => mm.revert()
    },
    { scope: rootRef }
  )

  // Executa Flip compartilhado nas abas de lente após atualização do React
  useLayoutEffect(() => {
    const state = pillFlipStateRef.current
    if (!state || prefersReducedMotion()) {
      pillFlipStateRef.current = null
      return
    }
    Flip.from(state, {
      targets: '[data-flip-id="lens-active-pill"]',
      duration: 0.34,
      ease: "monetaEase",
      scale: true,
    })
    pillFlipStateRef.current = null
  }, [activeLens])

  // Executa Flip entre thumbnail do Showcase e modal ampliado (Lightbox)
  useLayoutEffect(() => {
    const state = lightboxFlipStateRef.current
    if (!state || prefersReducedMotion()) {
      lightboxFlipStateRef.current = null
      return
    }
    Flip.from(state, {
      targets: '[data-flip-id="moneta-dashboard-frame"]',
      duration: 0.5,
      ease: "monetaGlide",
      scale: true,
      simple: true,
    })
    lightboxFlipStateRef.current = null
  }, [lightboxOpen])

  const handleSelectLens = contextSafe((lensId: FocusLensId) => {
    if (lensId === activeLens) return
    if (!prefersReducedMotion() && rootRef.current) {
      const pill = rootRef.current.querySelector('[data-flip-id="lens-active-pill"]')
      if (pill) {
        pillFlipStateRef.current = Flip.getState(pill)
      }
    }
    setActiveLens(lensId)

    if (!prefersReducedMotion()) {
      requestAnimationFrame(() => {
        if (lensHighlightRef.current && lensId !== "all") {
          gsap.fromTo(
            lensHighlightRef.current,
            { opacity: 0.3, scale: 0.985 },
            { opacity: 1, scale: 1, duration: 0.28, ease: "monetaEase" }
          )
        }
        if (captionRef.current) {
          gsap.fromTo(
            captionRef.current,
            { y: 3, opacity: 0.5 },
            { y: 0, opacity: 1, duration: 0.22, ease: "power2.out", clearProps: "transform,opacity" }
          )
        }
      })
    }
  })

  const openLightbox = contextSafe(() => {
    if (!prefersReducedMotion() && rootRef.current) {
      const frame = rootRef.current.querySelector('[data-flip-id="moneta-dashboard-frame"]')
      if (frame) {
        lightboxFlipStateRef.current = Flip.getState(frame)
      }
    }
    setLightboxOpen(true)
  })

  const closeLightbox = contextSafe(() => {
    if (!prefersReducedMotion() && rootRef.current) {
      const frame = rootRef.current.querySelector('[data-flip-id="moneta-dashboard-frame"]')
      if (frame) {
        lightboxFlipStateRef.current = Flip.getState(frame)
      }
    }
    setLightboxOpen(false)
    setZoomed(false)
  })

  useEffect(() => {
    if (!lightboxOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeLightbox()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [lightboxOpen, closeLightbox])

  return (
    <div ref={rootRef}>
      <div
        id="preview"
        ref={showcaseRef}
        className={`mt-10 scroll-mt-24 overflow-hidden rounded-2xl border bg-card transition-[border-color,box-shadow] duration-300 will-change-transform ${highlighted
          ? "border-primary/70 ring-2 ring-primary/35"
          : "border-border shadow-lg"
          }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-primary/85" />
              <span className="h-2.5 w-2.5 rounded-full bg-success/85" />
              <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/40" />
            </div>
            <span className="font-mono text-xs text-muted-foreground">
              {tx(
                "Moneta Dashboard — Exibição Visual · Dados sintéticos (Nexora Soluções · Out/2026)",
                "Moneta Dashboard — Visual Preview · Synthetic data (Nexora Soluções · Oct/2026)"
              )}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {liveUrlReady && (
              <a
                href={SITE_LINKS.dashboardLiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/15 px-3 py-2 text-xs font-medium text-primary transition-colors hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Monitor size={14} />
                {tx("Abrir Ao Vivo", "Open Live")}
                <ExternalLink size={12} />
              </a>
            )}
            <div data-impeccable-variants="2404a9ff" data-impeccable-variant-count="3" style={{ display: "contents" }}>
              {/* impeccable-variants-start 2404a9ff */}
              {/* Original */}
              <div data-impeccable-variant="original">
                <button
                  type="button"
                  onClick={openLightbox}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary/80 px-3 py-2 text-xs font-medium text-foreground transition-[background-color,transform] duration-150 hover:bg-secondary active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Maximize2 size={14} className="text-primary" />
                  {tx("Ampliar Exibição", "Expand View")}
                </button>
              </div>
              {/* Variants: insert below this line */}
              <style data-impeccable-css="2404a9ff">{`
                @scope ([data-impeccable-variant="1"]) {
                  :scope > .delight-v1 {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.5rem 0.85rem;
                    border-radius: 0.55rem;
                    border: 1px solid var(--border);
                    background: var(--secondary);
                    color: var(--foreground);
                    font-size: 0.75rem;
                    font-weight: 500;
                    cursor: pointer;
                    transition: border-color 180ms ease, background-color 180ms ease, transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1);
                  }
                  :scope > .delight-v1 svg {
                    transition: transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1);
                  }
                  :scope > .delight-v1:hover {
                    border-color: color-mix(in oklab, var(--primary) 60%, var(--border));
                    background: color-mix(in oklab, var(--primary) 12%, var(--secondary));
                  }
                  :scope > .delight-v1:hover svg {
                    transform: scale(1.18) rotate(6deg);
                  }
                  :scope > .delight-v1:active {
                    transform: scale(0.95);
                  }
                }
                @scope ([data-impeccable-variant="2"]) {
                  :scope > .delight-v2 {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.45rem 0.75rem;
                    border-radius: 0.55rem;
                    border: 1px solid var(--border);
                    background: var(--background);
                    color: var(--foreground);
                    font-size: 0.75rem;
                    font-weight: 500;
                    cursor: pointer;
                    transition: border-color 160ms ease, transform 180ms ease;
                  }
                  :scope > .delight-v2 .kbd-hint {
                    font-family: var(--font-mono);
                    font-size: 0.6875rem;
                    padding: 0.1rem 0.35rem;
                    border-radius: 0.3rem;
                    background: var(--secondary);
                    color: var(--muted-foreground);
                    border: 1px solid var(--border);
                  }
                  :scope > .delight-v2:hover {
                    border-color: var(--primary);
                  }
                  :scope > .delight-v2:active {
                    transform: scale(0.96);
                  }
                }
                @scope ([data-impeccable-variant="3"]) {
                  :scope > .delight-v3 {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.45rem;
                    padding: 0.5rem 0.9rem;
                    border-radius: 9999px;
                    border: 1px solid color-mix(in oklab, var(--primary) 45%, var(--border));
                    background: color-mix(in oklab, var(--primary) 14%, transparent);
                    color: var(--primary);
                    font-size: 0.75rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: background-color 180ms ease, transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1);
                  }
                  :scope > .delight-v3:hover {
                    background: color-mix(in oklab, var(--primary) 22%, transparent);
                    transform: translateY(-1px);
                  }
                  :scope > .delight-v3:active {
                    transform: scale(0.96);
                  }
                }
              `}</style>
              <div data-impeccable-variant="1">
                <button type="button" onClick={openLightbox} className="delight-v1">
                  <Maximize2 size={14} className="text-primary" />
                  <span>{tx("Ampliar Exibição", "Expand View")}</span>
                </button>
              </div>
              <div data-impeccable-variant="2" style={{ display: "none" }}>
                <button type="button" onClick={openLightbox} className="delight-v2">
                  <Maximize2 size={14} className="text-primary" />
                  <span>{tx("Ampliar Exibição", "Expand View")}</span>
                  <span className="kbd-hint">F</span>
                </button>
              </div>
              <div data-impeccable-variant="3" style={{ display: "none" }}>
                <button type="button" onClick={openLightbox} className="delight-v3">
                  <Maximize2 size={14} />
                  <span>{tx("Ampliar Exibição", "Expand View")}</span>
                </button>
              </div>
              {/* impeccable-variants-end 2404a9ff */}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 px-4 py-2.5 sm:px-5">
          <div
            className="flex flex-wrap gap-1.5"
            role="tablist"
            aria-label={tx(
              "Áreas da interface do Moneta Dashboard",
              "Moneta Dashboard interface areas"
            )}
          >
            {focusLenses.map((lens) => {
              const isSelected = activeLens === lens.id
              return (
                <button
                  key={lens.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectLens(lens.id)}
                  className={`relative rounded-lg px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isSelected
                    ? "font-semibold text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                    }`}
                >
                  {isSelected && (
                    <span
                      data-flip-id="lens-active-pill"
                      aria-hidden="true"
                      className="absolute inset-0 rounded-lg bg-primary shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{lens.label}</span>
                </button>
              )
            })}
          </div>

          <p ref={captionRef} className="max-w-[54ch] text-xs text-muted-foreground">
            {currentLens.caption}
          </p>
        </div>

        <div className="relative overflow-hidden bg-background">
          <button
            type="button"
            onClick={openLightbox}
            aria-label={tx(
              "Ampliar exibição visual do Moneta Dashboard",
              "Expand Moneta Dashboard visual preview"
            )}
            className="block w-full cursor-zoom-in text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          >
            <img
              data-flip-id={!lightboxOpen ? "moneta-dashboard-frame" : undefined}
              src={previewMoneta}
              alt={tx(
                "Interface do dashboard Moneta mostrando KPIs financeiros, gráfico de fluxo de caixa de 12 meses e despesas por centro de custo",
                "Moneta dashboard interface showing financial KPIs, 12-month cash flow chart, and expenses by cost center"
              )}
              className="block w-full object-cover transition-opacity duration-200 hover:opacity-95"
            />
          </button>

          {currentLens.box && (
            <div
              key={currentLens.id}
              ref={lensHighlightRef}
              aria-hidden="true"
              style={currentLens.box}
              className="pointer-events-none absolute rounded-xl border-2 border-primary bg-primary/8 shadow-[0_0_0_9999px_rgba(12,10,9,0.45)]"
            />
          )}
        </div>
      </div>

      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={tx(
            "Exibição ampliada do Moneta Dashboard",
            "Expanded view of Moneta Dashboard"
          )}
          onClick={closeLightbox}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-sm sm:p-6"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2.5">
                <Monitor size={16} className="text-primary" />
                <span className="font-heading text-sm font-semibold text-foreground">
                  {tx("Exibição Visual — Moneta Dashboard", "Visual Preview — Moneta Dashboard")} (
                  {currentLens.label})
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoomed((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary/80"
                >
                  {zoomed ? <ZoomOut size={14} /> : <ZoomIn size={14} />}
                  {zoomed
                    ? tx("Ajustar à tela (100%)", "Fit to screen (100%)")
                    : tx("Zoom detalhado (135%)", "Detailed zoom (135%)")}
                </button>
                <button
                  type="button"
                  onClick={closeLightbox}
                  aria-label={tx("Fechar exibição ampliada", "Close expanded view")}
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-secondary px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary/80"
                >
                  {zoomed ? <Minimize2 size={14} /> : <X size={14} />}
                  {tx("Fechar (Esc)", "Close (Esc)")}
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-background p-3 sm:p-4">
              <img
                data-flip-id="moneta-dashboard-frame"
                src={previewMoneta}
                alt={tx(
                  "Exibição detalhada do dashboard Moneta em alta definição",
                  "High-resolution detailed view of the Moneta dashboard"
                )}
                className={`mx-auto rounded-lg border border-border transition-transform duration-300 ease-out ${zoomed ? "w-[135%] max-w-none origin-top-left" : "w-full"
                  }`}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-2.5 text-xs text-muted-foreground sm:px-5">
              <span>{currentLens.caption}</span>
              <span className="font-mono text-xs text-primary">
                {liveUrlReady
                  ? tx("Deploy ativo configurado", "Active deployment configured")
                  : tx(
                      "Deploy interativo será vinculado em src/config/links.ts",
                      "Interactive deployment will be linked in src/config/links.ts"
                    )}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

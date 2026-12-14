import { useLayoutEffect, useMemo, useRef, useState } from "react"
import { Flip, gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap"
import { useLanguage } from "@/lib/i18n"

type LayerId = "all" | "backend" | "frontend" | "quality" | "delivery"

interface StackItem {
  name: string
  role: string
}

interface StackGroup {
  id: Exclude<LayerId, "all">
  title: string
  scopeMetric: string
  fillRatio: number
  items: StackItem[]
}

const GROUP_FILL_RATIOS = [0.92, 0.86, 0.96, 0.82]

function buildStackGroups(tx: (pt: string, en: string) => string): StackGroup[] {
  return [
    {
      id: "backend",
      title: tx("API e Dados", "API & Data"),
      scopeMetric: "12 controllers · V1–V11",
      fillRatio: GROUP_FILL_RATIOS[0],
      items: [
        {
          name: "Java 17 LTS",
          role: tx(
            "Base LTS com BigDecimal e Clock injetável nas regras contábeis.",
            "LTS foundation with BigDecimal and injectable Clock for accounting rules."
          ),
        },
        {
          name: "Spring Boot 3.5",
          role: tx(
            "12 controllers REST em arquitetura em camadas e validação declarativa.",
            "12 REST controllers in layered architecture with declarative validation."
          ),
        },
        {
          name: "Spring Security + JWT",
          role: tx(
            "Filtros BffSecretFilter e DemoReadOnlyFilter ativados no perfil prod.",
            "BffSecretFilter and DemoReadOnlyFilter enabled in the prod profile."
          ),
        },
        {
          name: "PostgreSQL 16",
          role: tx(
            "Colunas NUMERIC(19,2), CHECK (amount > 0) e índices compostos INCLUDE.",
            "NUMERIC(19,2) columns, CHECK (amount > 0), and composite INCLUDE indexes."
          ),
        },
        {
          name: "Flyway (V1–V11)",
          role: tx(
            "11 migrations versionadas do esquema inicial aos índices de carga.",
            "11 versioned migrations from initial schema to workload indexes."
          ),
        },
        {
          name: "Thymeleaf + OpenHTMLtoPDF",
          role: tx(
            "Renderiza relatórios executivos PDF no servidor sem expor HTML ao cliente.",
            "Renders executive PDF reports server-side without exposing HTML to the client."
          ),
        },
      ],
    },
    {
      id: "frontend",
      title: tx("Front-end e BFF", "Front-end & BFF"),
      scopeMetric: tx("8 visões · /bff/* zero-token", "8 views · zero-token /bff/*"),
      fillRatio: GROUP_FILL_RATIOS[1],
      items: [
        {
          name: "Next.js 16 (App Router)",
          role: tx(
            "Route Handlers /bff/* mantendo sessão de serviço em memória RAM.",
            "/bff/* Route Handlers keeping the service session in RAM."
          ),
        },
        {
          name: "React 19",
          role: tx(
            "8 visões operacionais com busca instantânea em Categorias e aba API.",
            "8 operational views with instant search in Categories and API tab."
          ),
        },
        {
          name: "TypeScript",
          role: tx(
            "Contratos estritos alinhados aos DTOs Record do back-end Java.",
            "Strict contracts aligned with the Java back-end Record DTOs."
          ),
        },
        {
          name: "Tailwind CSS v4",
          role: tx(
            "Tokens Stone & Amber com contraste AA e modo escuro padrão.",
            "Stone & Amber tokens with AA contrast and default dark mode."
          ),
        },
        {
          name: "TanStack Query v5",
          role: tx(
            "Cache em memória e invalidação automática pós-mutação.",
            "In-memory cache and automatic post-mutation invalidation."
          ),
        },
        {
          name: "Recharts",
          role: tx(
            "Série de fluxo de caixa de 12 meses e aderência orçamentária.",
            "12-month cash flow series and budget adherence charts."
          ),
        },
      ],
    },
    {
      id: "quality",
      title: tx("Qualidade", "Quality"),
      scopeMetric: tx("90 testes Java + 32 E2E", "90 Java tests + 32 E2E"),
      fillRatio: GROUP_FILL_RATIOS[2],
      items: [
        {
          name: "Testcontainers Postgres 16",
          role: tx(
            "Executa migrations V1–V11 e queries nativas em PostgreSQL real.",
            "Runs V1–V11 migrations and native queries against real PostgreSQL."
          ),
        },
        {
          name: "JUnit 5 + Mockito",
          role: tx(
            "90 testes em 17 suítes executáveis cobrindo domínio e hardening prod.",
            "90 tests across 17 runnable suites covering domain logic and prod hardening."
          ),
        },
        {
          name: "Playwright E2E",
          role: tx(
            "32 verificações (16 smoke + 16 baselines visuais) desktop e mobile.",
            "32 checks (16 smoke + 16 visual baselines) across desktop and mobile."
          ),
        },
        {
          name: "ESLint + TSC",
          role: tx(
            "Checagem estrita de tipos e lint executada antes de cada build.",
            "Strict type-checking and linting executed before every build."
          ),
        },
      ],
    },
    {
      id: "delivery",
      title: tx("Entrega", "Delivery"),
      scopeMetric: "Docker + Render + CI",
      fillRatio: GROUP_FILL_RATIOS[3],
      items: [
        {
          name: "Docker Multi-Stage",
          role: tx(
            "Imagens enxutas para Java 17 (API) e Node 22 Alpine (Dashboard).",
            "Lean images for Java 17 (API) and Node 22 Alpine (Dashboard)."
          ),
        },
        {
          name: "Docker Compose",
          role: tx(
            "Subida reprodutível com perfil --profile fullstack e bind em loopback.",
            "Reproducible startup with --profile fullstack and loopback binding."
          ),
        },
        {
          name: "Render Blueprint",
          role: tx(
            "Definição em render.yaml alinhada ao guia completo DEPLOY.md.",
            "render.yaml definition aligned with the full DEPLOY.md guide."
          ),
        },
        {
          name: "GitHub Actions CI",
          role: tx(
            "Workflow em .github/workflows/ci.yml validando Maven, lint, TSC e build.",
            "Workflow in .github/workflows/ci.yml validating Maven, lint, TSC, and build."
          ),
        },
      ],
    },
  ]
}

export function GlitchMarquee() {
  const { tx } = useLanguage()
  const sectionRef = useRef<HTMLElement>(null)
  const detailTextRef = useRef<HTMLParagraphElement>(null)
  const consoleTagRef = useRef<HTMLSpanElement>(null)
  const flipStateRef = useRef<Flip.FlipState | null>(null)
  const [layer, setLayer] = useState<LayerId>("all")
  const [selectedName, setSelectedName] = useState<string>("Spring Boot 3.5")

  const stackGroups = useMemo(() => buildStackGroups(tx), [tx])

  const filters = useMemo<{ id: LayerId; label: string }[]>(
    () => [
      { id: "all", label: tx("Todas as camadas (4)", "All layers (4)") },
      { id: "backend", label: tx("API e Dados", "API & Data") },
      { id: "frontend", label: tx("Front-end e BFF", "Front-end & BFF") },
      { id: "quality", label: tx("Qualidade", "Quality") },
      { id: "delivery", label: tx("Entrega", "Delivery") },
    ],
    [tx]
  )

  const selectedItem = useMemo(() => {
    for (const group of stackGroups) {
      const match = group.items.find((item) => item.name === selectedName)
      if (match) return match
    }
    return stackGroups[0].items[1]
  }, [stackGroups, selectedName])

  const visibleGroups =
    layer === "all" ? stackGroups : stackGroups.filter((group) => group.id === layer)

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia()
      const el = sectionRef.current
      if (!el) return

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-stack-card]", el)
        const bars = gsap.utils.toArray<HTMLElement>("[data-stack-bar]", el)

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: ".stack-grid-wrap",
            start: "clamp(top 84%)",
            once: true,
          },
        })

        tl.from(cards, {
          y: 34,
          scale: 0.96,
          opacity: 0.08,
          stagger: 0.09,
          duration: 0.6,
          ease: "monetaEase",
          clearProps: "transform,opacity",
        })
          .fromTo(
            bars,
            { scaleX: 0 },
            {
              scaleX: (i: number) => GROUP_FILL_RATIOS[i] ?? 0.85,
              duration: 0.75,
              stagger: 0.08,
              ease: "monetaEase",
              transformOrigin: "left center",
            },
            "<0.18"
          )
          .fromTo(
            ".stack-console-draw",
            { drawSVG: "0% 0%" },
            { drawSVG: "0% 100%", duration: 0.55, ease: "monetaEase" },
            "<0.1"
          )
      })

      return () => mm.revert()
    },
    { scope: sectionRef }
  )

  useLayoutEffect(() => {
    const state = flipStateRef.current
    if (!state || prefersReducedMotion()) {
      flipStateRef.current = null
      return
    }
    Flip.from(state, {
      targets: '[data-flip-id="stack-filter-pill"], [data-stack-card]',
      duration: 0.44,
      ease: "monetaEase",
      scale: true,
      fade: true,
      nested: true,
      onEnter: (elements) =>
        gsap.fromTo(
          elements,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.34, ease: "monetaEase" }
        ),
      onComplete: () => {
        ScrollTrigger.refresh()
      },
    })
    flipStateRef.current = null
  }, [layer])

  const handleFilterChange = contextSafe((nextLayer: LayerId) => {
    if (nextLayer === layer) return
    if (!prefersReducedMotion() && sectionRef.current) {
      flipStateRef.current = Flip.getState(
        sectionRef.current.querySelectorAll('[data-flip-id="stack-filter-pill"], [data-stack-card]')
      )
    }
    setLayer(nextLayer)
  })

  const handleSelectItem = contextSafe((item: StackItem) => {
    setSelectedName(item.name)
    if (prefersReducedMotion()) return
    requestAnimationFrame(() => {
      if (consoleTagRef.current) {
        gsap.to(consoleTagRef.current, {
          duration: 0.28,
          scrambleText: { text: item.name, chars: "01ABCDEF", speed: 0.85 },
        })
      }
      if (detailTextRef.current) {
        gsap.fromTo(
          detailTextRef.current,
          { y: 4, opacity: 0.45 },
          { y: 0, opacity: 1, duration: 0.22, ease: "power2.out", clearProps: "transform,opacity" }
        )
      }
    })
  })

  return (
    <section id="stack" ref={sectionRef} className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {tx("Stack por camada (sem enfeite)", "Stack by layer (no fluff)")}
          </h2>
          <p className="mt-2 max-w-[56ch] text-sm text-muted-foreground">
            {tx(
              "Cada ferramenta abaixo entra no repositório com papel específico — itens futuros ficam separados no roadmap.",
              "Every tool below is in the repository with a specific role — future items stay separated on the roadmap."
            )}
          </p>
        </div>

        <div
          className="flex flex-wrap gap-1.5"
          role="tablist"
          aria-label={tx("Filtrar camadas da stack", "Filter stack layers")}
        >
          {filters.map((f) => {
            const active = layer === f.id
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleFilterChange(f.id)}
                className={`relative rounded-lg px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  active
                    ? "font-semibold text-primary-foreground"
                    : "bg-secondary/70 text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                {active && (
                  <span
                    data-flip-id="stack-filter-pill"
                    aria-hidden="true"
                    className="absolute inset-0 rounded-lg bg-primary shadow-xs"
                  />
                )}
                <span className="relative z-10">{f.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div
        className={`stack-grid-wrap relative grid grid-cols-1 gap-4 ${visibleGroups.length === 1 ? "md:grid-cols-1" : "md:grid-cols-2"}`}
      >
        {visibleGroups.map((group) => (
          <div
            key={group.id}
            data-stack-card
            data-flip-id={`stack-${group.id}`}
            className="rounded-xl border border-border bg-card p-5 sm:p-6 transition-colors hover:border-primary/40"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-heading text-base font-semibold text-foreground">{group.title}</h3>
              <span className="font-mono text-xs text-muted-foreground">{group.scopeMetric}</span>
            </div>

            <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-secondary">
              <div
                data-stack-bar
                style={{ transform: `scaleX(${group.fillRatio})`, transformOrigin: "left center" }}
                className="h-full w-full rounded-full bg-primary/80 will-change-transform"
              />
            </div>

            <ul className="mt-5 flex flex-wrap gap-2">
              {group.items.map((item) => {
                const isSelected = selectedItem.name === item.name
                return (
                  <li key={item.name}>
                    <button
                      type="button"
                      onClick={() => handleSelectItem(item)}
                      onMouseEnter={() => handleSelectItem(item)}
                      className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        isSelected
                          ? "bg-primary/18 text-foreground ring-1 ring-primary/55"
                          : "bg-secondary/75 text-foreground/90 hover:bg-secondary"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isSelected ? "bg-primary" : "bg-primary/65"
                        }`}
                      />
                      {item.name}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="relative mt-5 overflow-hidden rounded-xl border border-border bg-card px-4 py-3.5 text-xs text-muted-foreground sm:px-5">
        <svg
          aria-hidden="true"
          viewBox="0 0 100 2"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] w-full"
        >
          <line
            className="stack-console-draw"
            x1="0"
            y1="1"
            x2="100"
            y2="1"
            stroke="var(--primary)"
            strokeOpacity="0.6"
            strokeWidth="2"
          />
        </svg>
        <p ref={detailTextRef} className="max-w-[54ch] leading-relaxed">
          <span ref={consoleTagRef} className="font-mono font-semibold text-primary">
            {selectedItem.name}
          </span>
          {": "}
          {selectedItem.role}
        </p>
      </div>
    </section>
  )
}

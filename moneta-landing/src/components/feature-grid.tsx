import { useLayoutEffect, useMemo, useRef, useState } from "react"
import { ChevronDown } from "lucide-react"
import { Flip, gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap"
import { useLanguage } from "@/lib/i18n"
import { TerminalCard } from "./bento/terminal-card"
import { MetricsCard } from "./bento/metrics-card"
import { StatusCard } from "./bento/status-card"
import { DitherCard } from "./bento/dither-card"

type Category = "all" | "core" | "planning" | "reports"

interface RouteEntry {
  method: "GET" | "POST" | "PUT" | "DELETE"
  path: string
  response: string
  detail: string
  category: Exclude<Category, "all">
}

function buildRoutes(tx: (pt: string, en: string) => string): RouteEntry[] {
  return [
    {
      method: "POST",
      path: "/api/auth/login",
      response: "{ accessToken, tokenType, expiresInSeconds, user }",
      detail: tx(
        "Autentica credenciais e entrega JWT assinado apenas ao BFF (nunca armazenado no navegador).",
        "Authenticates credentials and delivers the signed JWT only to the BFF (never stored in the browser)."
      ),
      category: "reports",
    },
    {
      method: "POST",
      path: "/api/auth/register",
      response: tx(
        "201 Created (desabilitado com 403 no perfil prod)",
        "201 Created (disabled with 403 in prod profile)"
      ),
      detail: tx(
        "Aberto para testes locais e bloqueado por filtro em produção para impedir cadastro arbitrário.",
        "Open for local testing and blocked by a filter in production to prevent arbitrary sign-ups."
      ),
      category: "reports",
    },
    {
      method: "GET",
      path: "/api/transactions",
      response: tx(
        "Lista paginada + header X-Total-Count + filtros",
        "Paginated list + X-Total-Count header + filters"
      ),
      detail: tx(
        "Suporta tipo, categoria, período, ordenação e paginação otimizada com índices compostos.",
        "Supports type, category, period, sorting, and pagination optimized with composite indexes."
      ),
      category: "core",
    },
    {
      method: "POST",
      path: "/api/transactions",
      response: tx(
        "Aceita campos PT/EN · valida valor > 0 e data",
        "Accepts PT/EN fields · validates amount > 0 and date"
      ),
      detail: tx(
        "Valida precisão BigDecimal, ownership da categoria vinculada e regra temporal para despesas.",
        "Validates BigDecimal precision, linked category ownership, and temporal rules for expenses."
      ),
      category: "core",
    },
    {
      method: "PUT",
      path: "/api/transactions/{id}",
      response: tx(
        "Atualização isolada por userId (404 se alheio)",
        "Update isolated by userId (404 if owned by another user)"
      ),
      detail: tx(
        "Verifica titularidade no repositório antes de alterar; em demo prod retorna 403 DEMO_READ_ONLY.",
        "Checks ownership in the repository before updating; in prod demo returns 403 DEMO_READ_ONLY."
      ),
      category: "core",
    },
    {
      method: "DELETE",
      path: "/api/transactions/{id}",
      response: "204 No Content",
      detail: tx(
        "Remove lançamento do próprio usuário e recalcula projeções mensais sem resíduos.",
        "Deletes the user's own entry and recalculates monthly projections cleanly."
      ),
      category: "core",
    },
    {
      method: "GET",
      path: "/api/categories",
      response: "[{ id, name, colorToken, monthlyCeiling, kind }]",
      detail: tx(
        "Retorna centros de custo com tipo (FIXED/VARIABLE/SERVICE/SUBSCRIPTION) e teto configurado.",
        "Returns cost centers with kind (FIXED/VARIABLE/SERVICE/SUBSCRIPTION) and configured ceiling."
      ),
      category: "core",
    },
    {
      method: "DELETE",
      path: "/api/categories/{id}",
      response: tx(
        "204 / 409 Conflict se houver lançamentos",
        "204 / 409 Conflict if linked entries exist"
      ),
      detail: tx(
        "Preserva integridade referencial bloqueando exclusão quando existem movimentações vinculadas.",
        "Preserves referential integrity by blocking deletion when linked transactions exist."
      ),
      category: "core",
    },
    {
      method: "GET",
      path: "/api/accounts/summary",
      response: tx(
        "Total de contas, saldo acumulado e regularidade",
        "Account count, cumulative balance, and consistency"
      ),
      detail: tx(
        "Consolida saldos por conta e histórico mensal com agregações direto no serviço.",
        "Consolidates per-account balances and monthly history with service-level aggregations."
      ),
      category: "planning",
    },
    {
      method: "GET",
      path: "/api/budget",
      response: tx(
        "Realizado vs teto orçamentário por categoria",
        "Actual vs budget ceiling by category"
      ),
      detail: tx(
        "Calcula percentual de aderência e sinaliza estouro de centro de custo em tempo real.",
        "Computes adherence percentage and flags cost-center overruns in real time."
      ),
      category: "planning",
    },
    {
      method: "PUT",
      path: "/api/budget/{categoryId}",
      response: tx(
        "Define ou atualiza teto mensal da categoria",
        "Sets or updates the category monthly ceiling"
      ),
      detail: tx(
        "Atualiza limite mensal persistido em NUMERIC(19,2) para cálculo imediato de aderência.",
        "Updates the monthly limit persisted as NUMERIC(19,2) for immediate adherence calculation."
      ),
      category: "planning",
    },
    {
      method: "GET",
      path: "/api/forecast",
      response: tx(
        "Projeção trimestral + fatores de risco e mitigação",
        "Quarterly forecast + risk factors and mitigation"
      ),
      detail: tx(
        "Cruza média histórica ponderada e tetos configurados com mitigação de riscos cadastrados.",
        "Combines weighted historical averages and configured ceilings with registered risk mitigations."
      ),
      category: "planning",
    },
    {
      method: "GET",
      path: "/api/summary/monthly",
      response: "{ year, month, totalIncome, totalExpense, balance }",
      detail: tx(
        "Agrega receitas, despesas e resultado do mês usando aritmética exata em BigDecimal.",
        "Aggregates monthly income, expenses, and net balance using exact BigDecimal arithmetic."
      ),
      category: "reports",
    },
    {
      method: "GET",
      path: "/api/reports/monthly/pdf",
      response: "application/pdf (Thymeleaf + OpenHTMLtoPDF)",
      detail: tx(
        "Renderiza PDF executivo no back-end evitando exposição de motor HTML no navegador.",
        "Renders the executive PDF on the back-end, avoiding HTML engine exposure in the browser."
      ),
      category: "reports",
    },
    {
      method: "POST",
      path: "/api/reports/profile/logo",
      response: tx(
        "Upload PNG/JPG até 1 MB (SVG bloqueado)",
        "PNG/JPG upload up to 1 MB (SVG blocked)"
      ),
      detail: tx(
        "Valida assinatura binária do arquivo (magic bytes) e rejeita SVG contra XSS armazenado.",
        "Validates binary file signature (magic bytes) and rejects SVG to prevent stored XSS."
      ),
      category: "reports",
    },
    {
      method: "GET",
      path: "/api/notifications",
      response: tx(
        "Notificações e preferências por usuário",
        "Per-user notifications and preferences"
      ),
      detail: tx(
        "Entrega alertas de vencimento e teto com filtragem por tenant autenticado.",
        "Delivers due-date and ceiling alerts filtered by the authenticated tenant."
      ),
      category: "reports",
    },
  ]
}

const METHOD_STYLES: Record<RouteEntry["method"], string> = {
  GET: "bg-success/15 text-success",
  POST: "bg-primary/15 text-primary",
  PUT: "border border-border bg-secondary text-foreground",
  DELETE: "border border-chart-3/35 bg-chart-3/10 text-red-700 dark:bg-background/85 dark:text-red-300",
}

export function FeatureGrid() {
  const { tx } = useLanguage()
  const sectionRef = useRef<HTMLElement>(null)
  const flipStateRef = useRef<Flip.FlipState | null>(null)
  const [filter, setFilter] = useState<Category>("all")
  const [expandedKey, setExpandedKey] = useState<string | null>(null)

  const routes = useMemo(() => buildRoutes(tx), [tx])
  const tabs = useMemo<{ id: Category; label: string }[]>(
    () => [
      { id: "all", label: tx("Principais rotas (16)", "Main routes (16)") },
      { id: "core", label: tx("Core Financeiro", "Financial Core") },
      { id: "planning", label: tx("Planejamento", "Planning") },
      { id: "reports", label: tx("Relatórios & Segurança", "Reports & Security") },
    ],
    [tx]
  )

  const visibleRoutes = filter === "all" ? routes : routes.filter((r) => r.category === filter)

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia()
      const el = sectionRef.current
      if (!el) return

      mm.add(
        {
          desktop: "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
          mobile: "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
        },
        (context) => {
          const isDesktop = context.conditions?.desktop ?? false

          // Coreografia cruzada nos 4 painéis de telemetria
          const bentoItems = gsap.utils.toArray<HTMLElement>("[data-bento-item]", el)
          gsap.from(bentoItems, {
            x: (i: number) => (isDesktop ? (i % 2 === 0 ? -24 : 24) : 0),
            y: 28,
            scale: 0.96,
            opacity: 0.08,
            stagger: 0.1,
            duration: 0.62,
            ease: "monetaEase",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: ".bento-chamber-grid",
              start: "clamp(top 84%)",
              once: true,
            },
          })

          // Cascata em lote nos contratos HTTP ao entrar na viewport
          const rows = gsap.utils.toArray<HTMLElement>("[data-route-row]", el)
          ScrollTrigger.batch(rows, {
            interval: 0.06,
            batchMax: 6,
            start: "clamp(top 90%)",
            once: true,
            onEnter: (batch) => {
              gsap.from(batch, {
                x: -14,
                opacity: 0.25,
                stagger: 0.035,
                duration: 0.42,
                ease: "monetaEase",
                clearProps: "transform,opacity",
              })
            },
          })
        }
      )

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
      targets: '[data-flip-id="endpoints-filter-pill"], [data-route-row]',
      duration: 0.36,
      ease: "monetaEase",
      nested: true,
      onComplete: () => {
        ScrollTrigger.refresh()
      },
    })
    flipStateRef.current = null
  }, [filter, expandedKey])

  const captureFlipState = () => {
    if (prefersReducedMotion() || !sectionRef.current) return
    flipStateRef.current = Flip.getState(
      sectionRef.current.querySelectorAll('[data-flip-id="endpoints-filter-pill"], [data-route-row]')
    )
  }

  const handleFilterChange = contextSafe((tabId: Category) => {
    if (tabId === filter) return
    captureFlipState()
    setFilter(tabId)
    setExpandedKey(null)
  })

  const handleToggleRow = contextSafe((rowKey: string) => {
    captureFlipState()
    setExpandedKey((prev) => (prev === rowKey ? null : rowKey))
  })

  return (
    <section id="endpoints" ref={sectionRef} className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
      <div className="mb-8 flex flex-col justify-between gap-3 border-b border-border pb-5 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {tx("Testes, qualidade e contratos da API", "Tests, quality, and API contracts")}
          </h2>
          <p className="mt-2 max-w-[58ch] text-sm text-muted-foreground">
            {tx(
              "Camadas (Controller → Service → Repository) cobertas por 90 testes em PostgreSQL real (Testcontainers), 32 checks E2E e CI em GitHub Actions. Swagger ativo em dev e desligado em prod.",
              "Layers (Controller → Service → Repository) covered by 90 tests on real PostgreSQL (Testcontainers), 32 E2E checks, and GitHub Actions CI. Swagger enabled in dev and disabled in prod."
            )}
          </p>
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          {tx("12 controllers · CI Maven + Next", "12 controllers · Maven + Next CI")}
        </span>
      </div>

      <div className="bento-chamber-grid grid grid-cols-1 gap-4 md:grid-cols-2">
        <div data-bento-item>
          <TerminalCard />
        </div>
        <div data-bento-item>
          <MetricsCard />
        </div>
        <div data-bento-item>
          <StatusCard />
        </div>
        <div id="regras" data-bento-item className="scroll-mt-24">
          <DitherCard />
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex flex-col justify-between gap-3 border-b border-border px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
          <div>
            <h3 className="font-heading text-sm font-semibold text-foreground">
              {tx("Contratos HTTP (/api/** via BFF)", "HTTP Contracts (/api/** via BFF)")}
            </h3>
            <p className="font-mono text-xs text-muted-foreground">
              {tx(
                "Clique em uma rota para ver a garantia de domínio · Gzip ativo",
                "Click a route to inspect the domain guarantee · Gzip enabled"
              )}
            </p>
          </div>

          <div
            className="flex flex-wrap gap-1.5"
            role="tablist"
            aria-label={tx("Filtrar endpoints por domínio", "Filter endpoints by domain")}
          >
            {tabs.map((tab) => {
              const active = filter === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleFilterChange(tab.id)}
                  className={`relative rounded-lg px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    active
                      ? "font-semibold text-primary-foreground"
                      : "bg-secondary/70 text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  {active && (
                    <span
                      data-flip-id="endpoints-filter-pill"
                      aria-hidden="true"
                      className="absolute inset-0 rounded-lg bg-primary shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="divide-y divide-border/70 px-4 py-1 font-mono text-xs sm:px-5">
          {visibleRoutes.map((route) => {
            const rowKey = `${route.method}-${route.path}`
            const isExpanded = expandedKey === rowKey
            return (
              <div key={rowKey} data-route-row data-flip-id={rowKey}>
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => handleToggleRow(rowKey)}
                  className="grid w-full grid-cols-[64px_1fr_20px] items-center gap-x-3 gap-y-1 py-3 text-left transition-colors hover:bg-secondary/35 md:grid-cols-[72px_270px_1fr_20px]"
                >
                  <span
                    className={`inline-flex w-fit items-center justify-center rounded-md px-2 py-0.5 text-xs font-semibold ${METHOD_STYLES[route.method]}`}
                  >
                    {route.method}
                  </span>
                  <span className="break-all font-medium text-foreground">{route.path}</span>
                  <span className="col-span-2 font-sans text-xs text-muted-foreground md:col-span-1">
                    {route.response}
                  </span>
                  <ChevronDown
                    size={14}
                    className={`justify-self-end text-muted-foreground transition-transform duration-200 ${
                      isExpanded ? "rotate-180 text-primary" : ""
                    }`}
                  />
                </button>

                {isExpanded && (
                  <div className="mb-3 rounded-lg bg-secondary/45 px-3.5 py-2.5 font-sans text-xs text-muted-foreground">
                    <span className="font-mono font-semibold text-primary">
                      {tx("Garantia:", "Guarantee:")}
                    </span>{" "}
                    {route.detail}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

import { useLayoutEffect, useMemo, useRef, useState } from "react"
import { Check, Copy } from "lucide-react"
import { Flip, gsap, prefersReducedMotion, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap"
import { useLanguage } from "@/lib/i18n"

type SnippetId = "transaction" | "summary" | "guard"

function buildSnippets(
  tx: (pt: string, en: string) => string
): Record<SnippetId, { label: string; badge: string; badgeTone: string; code: string }> {
  return {
    transaction: {
      label: "POST /transactions",
      badge: "201 Created",
      badgeTone: "bg-success/15 text-success",
      code: `POST /api/transactions
Authorization: Bearer <ram-jwt>
X-BFF-Secret: <shared-secret>
Content-Type: application/json

{
  "descricao": "Software, Licenças & SaaS",
  "valor": 2332.17,
  "tipo": "EXPENSE",
  "data": "2026-10-15",
  "categoriaId": 4
}

HTTP/1.1 201 Created
{
  "id": 148,
  "descricao": "Software, Licenças & SaaS",
  "valor": 2332.17,
  "tipo": "EXPENSE",
  "data": "2026-10-15"
}`,
    },
    summary: {
      label: "GET /summary",
      badge: "200 OK",
      badgeTone: "bg-success/15 text-success",
      code: `GET /api/summary/monthly?year=2026&month=10
Authorization: Bearer <ram-jwt>
X-BFF-Secret: <shared-secret>

HTTP/1.1 200 OK
{
  "year": 2026,
  "month": 10,
  "totalIncome": 371043.00,
  "totalExpense": 315524.46,
  "balance": 55518.54,
  "savingsRate": 15.0
}`,
    },
    guard: {
      label: tx("Guarda Readonly", "Readonly Guard"),
      badge: "403 DEMO_READ_ONLY",
      badgeTone: "border border-chart-3/35 bg-chart-3/10 text-red-700 dark:bg-background/85 dark:text-red-300",
      code: `DELETE /api/transactions/148
X-BFF-Secret: <shared-secret>
Authorization: Bearer <demo-jwt>

HTTP/1.1 403 Forbidden
{
  "status": 403,
  "error": "Forbidden",
  "code": "DEMO_READ_ONLY",
  "message": "Modo demonstração: somente leitura",
  "path": "/api/transactions/148"
}`,
    },
  }
}

const SECURITY_GATES = [
  { x: 40, label: "Browser", sub: "Zero JWT" },
  { x: 255, label: "BFF Proxy", sub: "11 Allowlist" },
  { x: 495, label: "BffSecretFilter", sub: "X-BFF-Secret" },
  { x: 745, label: "DemoReadOnly", sub: "403 Prod" },
  { x: 960, label: "Postgres 16", sub: "404 Isolate" },
] as const

export function AboutSection() {
  const { locale, tx } = useLanguage()
  const sectionRef = useRef<HTMLElement>(null)
  const spotlightHeadingRef = useRef<HTMLHeadingElement>(null)
  const codeBlockRef = useRef<HTMLPreElement>(null)
  const secPacketRef = useRef<SVGCircleElement>(null)
  const pillFlipStateRef = useRef<Flip.FlipState | null>(null)
  const [activeTab, setActiveTab] = useState<SnippetId>("transaction")
  const [copied, setCopied] = useState(false)

  const snippets = useMemo(() => buildSnippets(tx), [tx])
  const current = snippets[activeTab]

  const archPillars = useMemo(
    () => [
      { id: "runtime", label: tx("Linguagem & Runtime", "Language & Runtime"), value: "Java 17 LTS" },
      { id: "framework", label: tx("Framework API", "API Framework"), value: "Spring Boot 3.5" },
      { id: "frontend", label: tx("Front-end & BFF", "Front-end & BFF"), value: "Next.js 16 + React 19" },
      { id: "database", label: tx("Banco Relacional", "Relational Database"), value: "PostgreSQL 16" },
    ],
    [tx]
  )

  const securityControls = useMemo(
    () => [
      {
        id: "bff-session",
        control: tx("Sessão BFF zero-token", "Zero-token BFF session"),
        where: "moneta-dashboard/lib/server/demo-session.ts",
        why: tx(
          "Mantém o JWT apenas na memória RAM do servidor com single-flight; nenhum token ou BACKEND_URL chega ao navegador.",
          "Keeps the JWT solely in server RAM with single-flight locking; no token or BACKEND_URL ever reaches the browser."
        ),
      },
      {
        id: "bff-secret",
        control: tx("Segredo interno X-BFF-Secret", "Internal X-BFF-Secret header"),
        where: "BffSecretFilter.java + app/bff/**",
        why: tx(
          "No perfil prod, bloqueia (403) chamadas diretas à API sem o header (>= 32 chars, comparação em tempo constante).",
          "In the prod profile, blocks (403) direct API calls missing the header (>= 32 chars, constant-time comparison)."
        ),
      },
      {
        id: "prod-readonly",
        control: tx(
          "Cadastro e escrita demo travados em prod",
          "Sign-up and demo writes locked in prod"
        ),
        where: "AuthController.java + DemoReadOnlyFilter.java",
        why: tx(
          "Desabilita POST /api/auth/register (403) e impede mutações da conta demo direto na camada Servlet (403 DEMO_READ_ONLY).",
          "Disables POST /api/auth/register (403) and blocks demo-account mutations right at the Servlet layer (403 DEMO_READ_ONLY)."
        ),
      },
      {
        id: "anti-ssrf",
        control: tx("Anti-SSRF e anti-path traversal", "Anti-SSRF & anti-path traversal"),
        where: "moneta-dashboard/app/bff/[...path]/route.ts",
        why: tx(
          "Restringe o proxy a 11 recursos /api/* e 13 query keys; rejeita .., //, \\, %2e, /actuator/* e /api/auth/*.",
          "Restricts the proxy to 11 /api/* resources and 13 query keys; rejects .., //, \\, %2e, /actuator/*, and /api/auth/*."
        ),
      },
      {
        id: "csrf-csp",
        control: tx("CSRF, CSP, HSTS e superfície mínima", "CSRF, CSP, HSTS & minimal surface"),
        where: "next.config.mjs + application-prod.yml",
        why: tx(
          "Valida Origin e Sec-Fetch-Site, aplica frame-ancestors 'none', desliga Swagger em prod e limita Actuator a /health.",
          "Validates Origin and Sec-Fetch-Site, enforces frame-ancestors 'none', disables Swagger in prod, and limits Actuator to /health."
        ),
      },
    ],
    [tx]
  )

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia()
      const el = sectionRef.current
      if (!el) return

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Entrada do painel principal de Arquitetura
        gsap.from(".arch-showcase-frame", {
          y: 34,
          scale: 0.975,
          opacity: 0.08,
          duration: 0.65,
          ease: "monetaEase",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: ".arch-showcase-frame",
            start: "clamp(top 86%)",
            once: true,
          },
        })

        // Circuito de segurança em #seguranca controlado por scrub no scroll
        const secContainer = document.querySelector("#seguranca")
        if (secContainer) {
          const circuitTl = gsap.timeline({
            scrollTrigger: {
              trigger: secContainer,
              start: "clamp(top 82%)",
              end: "clamp(bottom 58%)",
              scrub: 0.5,
            },
          })

          circuitTl.fromTo(
            "#security-circuit-line",
            { drawSVG: "0% 0%" },
            { drawSVG: "0% 100%", ease: "none" },
            0
          )

          if (secPacketRef.current) {
            circuitTl.to(
              secPacketRef.current,
              {
                motionPath: {
                  path: "#security-circuit-line",
                  align: "#security-circuit-line",
                  alignOrigin: [0.5, 0.5],
                },
                ease: "none",
              },
              0
            )
          }
        }

        const rows = gsap.utils.toArray<HTMLElement>("[data-security-row]", el)
        ScrollTrigger.batch(rows, {
          interval: 0.07,
          batchMax: 5,
          start: "clamp(top 88%)",
          once: true,
          onEnter: (batch) => {
            gsap.from(batch, {
              x: -20,
              opacity: 0.15,
              stagger: 0.07,
              duration: 0.5,
              ease: "monetaEase",
              clearProps: "transform,opacity",
            })
          },
        })
      })

      return () => mm.revert()
    },
    { scope: sectionRef }
  )

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (spotlightHeadingRef.current) {
          SplitText.create(spotlightHeadingRef.current, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            aria: "auto",
            onSplit(self) {
              return gsap.from(self.lines, {
                yPercent: 105,
                duration: 0.58,
                stagger: 0.08,
                ease: "monetaEase",
                clearProps: "transform",
                scrollTrigger: {
                  trigger: spotlightHeadingRef.current,
                  start: "clamp(top 86%)",
                  once: true,
                },
              })
            },
          })
        }
      })

      return () => mm.revert()
    },
    { scope: sectionRef, dependencies: [locale], revertOnUpdate: true }
  )

  useLayoutEffect(() => {
    const state = pillFlipStateRef.current
    if (!state || prefersReducedMotion()) {
      pillFlipStateRef.current = null
      return
    }
    Flip.from(state, {
      targets: '[data-flip-id="payload-tab-pill"]',
      duration: 0.34,
      ease: "monetaEase",
      scale: true,
    })
    pillFlipStateRef.current = null
  }, [activeTab])

  const handleTabChange = contextSafe((key: SnippetId) => {
    if (key === activeTab) return
    if (!prefersReducedMotion() && sectionRef.current) {
      const pill = sectionRef.current.querySelector('[data-flip-id="payload-tab-pill"]')
      if (pill) {
        pillFlipStateRef.current = Flip.getState(pill)
      }
    }
    setActiveTab(key)
    setCopied(false)
    if (prefersReducedMotion()) return
    requestAnimationFrame(() => {
      if (!codeBlockRef.current) return
      gsap.fromTo(
        codeBlockRef.current,
        { y: 5, opacity: 0.5 },
        { y: 0, opacity: 1, duration: 0.22, ease: "power2.out", clearProps: "transform,opacity" }
      )
    })
  })

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      /* ignore clipboard failures */
    }
  }

  return (
    <section id="arquitetura" ref={sectionRef} className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
      <div className="mb-8 flex flex-col justify-between gap-3 border-b border-border pb-5 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {tx(
              "Arquitetura pensada para produção e auditoria",
              "Architecture built for production and auditability"
            )}
          </h2>
          <p className="mt-2 max-w-[54ch] text-sm text-muted-foreground">
            {tx(
              "Nenhum token JWT, segredo ou URL interna da API trafega até o navegador. Toda comunicação externa passa pelo proxy BFF na mesma origem.",
              "No JWT token, secret, or internal API URL ever reaches the browser. All external traffic goes through the same-origin BFF proxy."
            )}
          </p>
        </div>
        <span className="font-mono text-xs text-muted-foreground">Zero-Token BFF</span>
      </div>

      <div className="arch-showcase-frame grid grid-cols-1 overflow-hidden rounded-xl border border-border bg-card lg:grid-cols-2">
        <div className="flex flex-col border-b border-border lg:border-b-0 lg:border-r">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
            <div
              className="flex flex-wrap gap-1.5"
              role="tablist"
              aria-label={tx("Exemplos de payload da API", "API payload examples")}
            >
              {(Object.keys(snippets) as SnippetId[]).map((key) => {
                const active = activeTab === key
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleTabChange(key)}
                    className={`relative rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      active
                        ? "font-semibold text-primary-foreground"
                        : "bg-secondary/70 text-muted-foreground hover:bg-secondary hover:text-foreground"
                    }`}
                  >
                    {active && (
                      <span
                        data-flip-id="payload-tab-pill"
                        aria-hidden="true"
                        className="absolute inset-0 rounded-lg bg-primary shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{snippets[key].label}</span>
                  </button>
                )
              })}
            </div>

            <div className="flex items-center gap-2">
              <span className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-medium ${current.badgeTone}`}>
                {current.badge}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                aria-label={tx("Copiar exemplo de payload", "Copy payload example")}
                className="inline-flex items-center gap-1 rounded-md border border-border/80 bg-secondary/70 px-2.5 py-1 font-mono text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                {copied ? <Check size={12} className="text-success" /> : <Copy size={12} />}
                {copied ? tx("Copiado", "Copied") : tx("Copiar", "Copy")}
              </button>
            </div>
          </div>

          <pre
            ref={codeBlockRef}
            className="flex-1 overflow-x-auto p-5 font-mono text-xs leading-relaxed text-foreground/90"
          >
            <code>{current.code}</code>
          </pre>
        </div>

        <div className="flex flex-col justify-between p-6">
          <div>
            <h3
              key={locale}
              ref={spotlightHeadingRef}
              className="font-heading text-2xl font-semibold leading-tight tracking-tight text-foreground [text-wrap:initial]"
            >
              {tx(
                "Segurança em camadas e dados confiáveis em",
                "Layered security and trustworthy data in"
              )}{" "}
              <span className="text-primary">{tx("tempo real", "real time")}</span>.
            </h3>
            <p className="mt-4 max-w-[54ch] text-sm leading-relaxed text-muted-foreground">
              {tx(
                "Na API, todas as regras contábeis ficam na camada de serviço com valores em",
                "In the API, all accounting rules live in the service layer using"
              )}{" "}
              <code className="font-mono text-foreground">BigDecimal</code>
              {tx(", índices de cobertura", " values, covering")}{" "}
              <code className="font-mono text-foreground">INCLUDE</code>
              {tx(", proteção contra consultas N+1 (", " indexes, N+1 query protection (")}
              <code className="font-mono text-foreground">@EntityGraph</code>
              {tx(
                ") e geração de PDF executivo com Thymeleaf + OpenHTMLtoPDF.",
                "), and executive PDF generation with Thymeleaf + OpenHTMLtoPDF."
              )}
            </p>
            <p className="mt-3 max-w-[54ch] text-sm leading-relaxed text-muted-foreground">
              {tx("No perfil", "In the")}{" "}
              <code className="font-mono text-foreground">prod</code>
              {tx(", o back-end exige o header", " profile, the back-end requires the")}{" "}
              <code className="font-mono text-foreground">X-BFF-Secret</code>{" "}
              {tx(
                "em tempo constante, desabilita cadastro público e reforça o bloqueio",
                "header with constant-time comparison, disables public sign-up, and enforces the"
              )}{" "}
              <code className="font-mono text-foreground">DEMO_READ_ONLY</code>{" "}
              {tx(
                "diretamente nos filtros de segurança — impedindo contorno mesmo fora do BFF.",
                "lock directly in the security filters — preventing bypass even outside the BFF."
              )}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 border-t border-border pt-6">
            {archPillars.map((item) => (
              <div key={item.id}>
                <div className="font-heading text-base font-semibold text-primary">{item.value}</div>
                <div className="mt-0.5 text-xs text-muted-foreground">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div
        id="seguranca"
        className="relative mt-6 scroll-mt-24 overflow-hidden rounded-xl border border-border bg-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3.5 sm:px-5">
          <div>
            <h3 className="font-heading text-sm font-semibold text-foreground">
              {tx(
                "Controles de Segurança Verificados no Código",
                "Security Controls Verified in Code"
              )}
            </h3>
            <p className="max-w-[66ch] text-xs text-muted-foreground">
              {tx(
                "Extraído de SECURITY.md. Em hospedagem gratuita PaaS a URL da API fica pública, protegida pelo segredo X-BFF-Secret em prod.",
                "Extracted from SECURITY.md. On free PaaS hosting the API URL is public, protected by the X-BFF-Secret header in prod."
              )}
            </p>
          </div>
          <span className="font-mono text-xs text-success">SECURITY.md · Scroll-Driven Trace</span>
        </div>

        {/* Circuito SVG de 5 barreiras percorrido conforme o scroll */}
        <div className="hidden border-b border-border/80 px-5 py-4 md:block">
          <svg
            viewBox="0 0 1000 54"
            className="w-full select-none"
            role="img"
            aria-label={tx(
              "Traçado das 5 camadas de defesa do Moneta ligadas ao scroll",
              "Scroll-linked trace of Moneta's 5 defense layers"
            )}
          >
            <line x1="40" y1="18" x2="960" y2="18" stroke="var(--border)" strokeWidth="1.5" />
            <path
              id="security-circuit-line"
              d="M 40 18 L 960 18"
              stroke="var(--success)"
              strokeWidth="2"
              fill="none"
            />
            {SECURITY_GATES.map((g) => (
              <g key={g.label}>
                <circle cx={g.x} cy="18" r="5" fill="var(--card)" stroke="var(--success)" strokeWidth="2" />
                <text
                  x={g.x}
                  y="37"
                  textAnchor={g.x < 100 ? "start" : g.x > 900 ? "end" : "middle"}
                  fill="var(--foreground)"
                  className="font-mono font-semibold"
                  style={{ fontSize: 11 }}
                >
                  {g.label}
                </text>
                <text
                  x={g.x}
                  y="50"
                  textAnchor={g.x < 100 ? "start" : g.x > 900 ? "end" : "middle"}
                  fill="var(--muted-foreground)"
                  className="font-mono"
                  style={{ fontSize: 10 }}
                >
                  {g.sub}
                </text>
              </g>
            ))}
            <circle ref={secPacketRef} cx="40" cy="18" r="4.5" fill="var(--primary)" />
          </svg>
        </div>

        <div className="divide-y divide-border/70 px-4 py-1 sm:px-5">
          {securityControls.map((row) => (
            <div
              key={row.id}
              data-security-row
              className="grid grid-cols-1 gap-2 py-3.5 md:grid-cols-[240px_280px_1fr] md:items-start md:gap-4"
            >
              <div className="text-xs font-semibold text-foreground">{row.control}</div>
              <div className="break-all font-mono text-xs text-primary">{row.where}</div>
              <p className="max-w-[60ch] text-xs leading-relaxed text-muted-foreground">{row.why}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

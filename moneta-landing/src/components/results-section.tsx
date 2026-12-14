import { useEffect, useMemo, useRef } from "react"
import { gsap, useGSAP } from "@/lib/gsap"
import { useLanguage } from "@/lib/i18n"

export function ResultsSection() {
  const { locale, tx } = useLanguage()
  const sectionRef = useRef<HTMLElement>(null)
  const numberLocale = locale === "en" ? "en-US" : "pt-BR"
  const numberLocaleRef = useRef(numberLocale)

  useEffect(() => {
    numberLocaleRef.current = numberLocale
  }, [numberLocale])

  const heroResults = useMemo(
    () => [
      {
        id: "java-tests",
        target: 90,
        prefix: "",
        suffix: "",
        label: tx("Testes em 17 suítes Java", "Tests across 17 Java suites"),
        detail: tx(
          "Unitários e integração com Testcontainers Postgres 16 (fail=0, skip=0), mais 32 checks E2E Playwright.",
          "Unit and integration tests with Testcontainers Postgres 16 (fail=0, skip=0), plus 32 Playwright E2E checks."
        ),
        tone: "text-success",
      },
      {
        id: "audited-entries",
        target: 3811,
        prefix: "",
        suffix: "",
        label: tx("Lançamentos auditados", "Audited entries"),
        detail: tx(
          "Base sintética de 12 meses (Nexora Soluções, 16 contas e 11 categorias até out/2026) validada em SQL.",
          "12-month synthetic dataset (Nexora Soluções, 16 accounts and 11 categories through Oct/2026) validated in SQL."
        ),
        tone: "text-primary",
      },
      {
        id: "client-jwt",
        target: 0,
        prefix: "",
        suffix: "",
        label: tx("Tokens JWT no cliente", "JWT tokens on the client"),
        detail: tx(
          "Allowlist de 11 recursos /api/*, teto de 64 KB, timeouts de 10s/30s e rate limit 120/20/30 req/min no BFF.",
          "11-resource /api/* allowlist, 64 KB cap, 10s/30s timeouts, and 120/20/30 req/min rate limit in the BFF."
        ),
        tone: "text-foreground",
      },
    ],
    [tx]
  )

  const assumedLimitations = useMemo(
    () => [
      {
        id: "shared-demo",
        title: tx("Demo compartilhada", "Shared demo"),
        detail: tx(
          "Todos os visitantes usam a mesma conta sintética. Em modo sandbox as edições seriam globais; por isso o padrão é readonly.",
          "All visitors share the same synthetic account. In sandbox mode edits would be global; that is why readonly is the default."
        ),
      },
      {
        id: "memory-rate-limit",
        title: tx("Rate limit em memória Node.js", "In-memory Node.js rate limit"),
        detail: tx(
          "Contadores em janela deslizante não são compartilhados entre múltiplas instâncias serverless — exige WAF ou Redis em escala.",
          "Sliding-window counters are not shared across multiple serverless instances — requires a WAF or Redis at scale."
        ),
      },
      {
        id: "secret-rotation",
        title: tx("Sem rotação automática de segredos", "No automatic secret rotation"),
        detail: tx(
          "JWT_SECRET e BFF_SHARED_SECRET exigem atualização manual e reinício; não há rate limit por IP no /api/auth/login da API.",
          "JWT_SECRET and BFF_SHARED_SECRET require manual updates and restart; there is no per-IP rate limit on the API's /api/auth/login."
        ),
      },
    ],
    [tx]
  )

  const realLearnings = useMemo(
    () => [
      {
        id: "utc-totals",
        title: tx(
          "Totais divergindo entre telas e fuso UTC",
          "Mismatched totals across screens and UTC timezone"
        ),
        lesson: tx(
          "Causa: serviços usando a data de hoje em UTC após o fim da série sintética (out/2026). Correção: período único em useReferencePeriod e SSR em America/Sao_Paulo.",
          "Cause: services using today's UTC date past the end of the synthetic series (Oct/2026). Fix: single reference period in useReferencePeriod and SSR in America/Sao_Paulo."
        ),
      },
      {
        id: "paas-lock",
        title: tx(
          "Bloqueio só no front não protege PaaS gratuita",
          "Front-end-only locks don't protect free PaaS"
        ),
        lesson: tx(
          "Causa: API em URL pública poderia aceitar /register ou mutações fora do BFF. Correção: BffSecretFilter, DemoReadOnlyFilter e suíte ProdSecurityHardeningIntegrationTest.",
          "Cause: a public API URL could still accept /register or mutations outside the BFF. Fix: BffSecretFilter, DemoReadOnlyFilter, and the ProdSecurityHardeningIntegrationTest suite."
        ),
      },
    ],
    [tx]
  )

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      const el = sectionRef.current
      if (!el) return

      mm.add(
        {
          desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
          mobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        },
        (context) => {
          const isDesktop = context.conditions?.desktop ?? false

          // Faixa heroica de resultados com contagem numérica e linhas DrawSVG
          const ledgerTl = gsap.timeline({
            scrollTrigger: {
              trigger: ".results-ledger-strip",
              start: "clamp(top 84%)",
              once: true,
            },
          })

          ledgerTl
            .from(".results-ledger-strip", {
              y: 30,
              scale: 0.975,
              opacity: 0.1,
              duration: 0.6,
              ease: "monetaEase",
              clearProps: "transform,opacity",
            })
            .fromTo(
              ".results-ledger-rule",
              { drawSVG: "0% 0%" },
              { drawSVG: "0% 100%", stagger: 0.1, duration: 0.55, ease: "monetaEase" },
              "<0.12"
            )

          const counters = gsap.utils.toArray<HTMLElement>("[data-result-target]", el)
          counters.forEach((node, idx) => {
            const target = Number(node.dataset.resultTarget || "0")
            const proxy = { val: 0 }
            ledgerTl.to(
              proxy,
              {
                val: target,
                duration: 0.72,
                ease: "power3.out",
                snap: { val: 1 },
                onUpdate: () => {
                  node.textContent =
                    target >= 1000 ? proxy.val.toLocaleString(numberLocaleRef.current) : String(proxy.val)
                },
                onComplete: () => {
                  node.textContent =
                    target >= 1000 ? target.toLocaleString(numberLocaleRef.current) : String(target)
                },
              },
              `<${idx * 0.05}`
            )
          })

          // Convergência das placas Limitações vs Aprendizados + IA
          const platesTl = gsap.timeline({
            scrollTrigger: {
              trigger: ".results-contrast-row",
              start: "clamp(top 86%)",
              once: true,
            },
          })

          platesTl
            .from(".results-limits-panel", {
              x: isDesktop ? -32 : 0,
              y: isDesktop ? 0 : 24,
              opacity: 0.1,
              duration: 0.62,
              ease: "monetaEase",
              clearProps: "transform,opacity",
            })
            .from(
              ".results-learnings-panel",
              {
                x: isDesktop ? 32 : 0,
                y: isDesktop ? 0 : 24,
                opacity: 0.1,
                duration: 0.62,
                ease: "monetaEase",
                clearProps: "transform,opacity",
              },
              "<0.08"
            )
        }
      )

      return () => mm.revert()
    },
    { scope: sectionRef }
  )

  return (
    <section id="resultados" ref={sectionRef} className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
      <div className="mb-8 flex flex-col justify-between gap-3 border-b border-border pb-5 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {tx(
              "Resultados, limitações assumidas e transparência",
              "Results, accepted limitations, and transparency"
            )}
          </h2>
          <p className="mt-2 max-w-[58ch] text-sm text-muted-foreground">
            {tx(
              "Números conferidos no projeto, trade-offs assumidos antes de escalar e o que foi decisão humana vs. apoio de IA.",
              "Numbers verified in the project, trade-offs accepted before scaling, and what was human engineering vs. AI assistance."
            )}
          </p>
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          {tx("Evidências & limites", "Evidence & limits")}
        </span>
      </div>

      {/* Faixa de impacto com contagem cinematográfica */}
      <div className="results-ledger-strip overflow-hidden rounded-2xl border border-border bg-card">
        <div className="grid grid-cols-1 divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
          {heroResults.map((item) => (
            <div key={item.id} className="p-6 sm:p-7">
              <div className={`font-heading text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl ${item.tone}`}>
                <span data-result-target={item.target} className="tabular-nums">
                  {item.target >= 1000 ? item.target.toLocaleString(numberLocale) : item.target}
                </span>
              </div>
              <svg
                aria-hidden="true"
                viewBox="0 0 100 2"
                preserveAspectRatio="none"
                className="my-3 block h-[2px] w-full"
              >
                <line
                  className="results-ledger-rule"
                  x1="0"
                  y1="1"
                  x2="100"
                  y2="1"
                  stroke="var(--primary)"
                  strokeOpacity="0.65"
                  strokeWidth="2"
                />
              </svg>
              <div className="text-sm font-semibold text-foreground">{item.label}</div>
              <p className="mt-1.5 max-w-[38ch] text-xs leading-relaxed text-muted-foreground">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="results-contrast-row mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="results-limits-panel overflow-hidden rounded-xl border border-border bg-card">
          <div className="border-b border-border px-5 py-3.5">
            <h3 className="font-heading text-sm font-semibold text-foreground">
              {tx(
                "Limitações assumidas (documentadas em SECURITY.md)",
                "Accepted limitations (documented in SECURITY.md)"
              )}
            </h3>
          </div>
          <div className="divide-y divide-border/75 px-5">
            {assumedLimitations.map((item) => (
              <div key={item.id} className="py-4">
                <div className="text-xs font-semibold text-primary">{item.title}</div>
                <p className="mt-1 max-w-[54ch] text-xs leading-relaxed text-muted-foreground">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="results-learnings-panel space-y-5">
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="border-b border-border px-5 py-3.5">
              <h3 className="font-heading text-sm font-semibold text-foreground">
                {tx(
                  "Aprendizados concretos (causa e correção)",
                  "Concrete learnings (root cause & fix)"
                )}
              </h3>
            </div>
            <div className="divide-y divide-border/75 px-5">
              {realLearnings.map((item) => (
                <div key={item.id} className="py-4">
                  <div className="text-xs font-semibold text-foreground">{item.title}</div>
                  <p className="mt-1 max-w-[54ch] text-xs leading-relaxed text-muted-foreground">
                    {item.lesson}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="border-b border-border px-5 py-3.5">
              <h3 className="font-heading text-sm font-semibold text-foreground">
                {tx(
                  "Uso transparente de IA no desenvolvimento",
                  "Transparent use of AI in development"
                )}
              </h3>
            </div>
            <div className="divide-y divide-border/75 px-5">
              <div className="py-4">
                <div className="text-xs font-semibold text-foreground">
                  {tx(
                    "Decisão, arquitetura e segurança humanas",
                    "Human decisions, architecture, and security"
                  )}
                </div>
                <p className="mt-1 max-w-[54ch] text-xs leading-relaxed text-muted-foreground">
                  {tx(
                    "Definição do BFF zero-token em RAM, modelagem monetária em NUMERIC(19,2), filtros BffSecretFilter/DemoReadOnlyFilter, schema V1–V11 e depuração do bug de fuso.",
                    "Design of the in-RAM zero-token BFF, NUMERIC(19,2) monetary modeling, BffSecretFilter/DemoReadOnlyFilter, V1–V11 schema, and debugging the timezone issue."
                  )}
                </p>
              </div>
              <div className="py-4">
                <div className="text-xs font-semibold text-foreground">
                  {tx("Aceleração com revisão e testes", "Acceleration with review and tests")}
                </div>
                <p className="mt-1 max-w-[54ch] text-xs leading-relaxed text-muted-foreground">
                  {tx(
                    "IA apoiou na estrutura de telas, documentação bilíngue e ampliação de testes — com validação via Maven Testcontainers, TypeScript strict e Playwright.",
                    "AI assisted with screen scaffolding, bilingual documentation, and test expansion — verified via Maven Testcontainers, strict TypeScript, and Playwright."
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

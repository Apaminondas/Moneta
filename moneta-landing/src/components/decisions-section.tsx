import { useMemo, useRef, useState } from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { gsap, prefersReducedMotion, ScrollTrigger, scrollToSection, useGSAP } from "@/lib/gsap"
import { useLanguage } from "@/lib/i18n"

const DECISIONS_COUNT = 6

function getDecisions(tx: (pt: string, en: string) => string) {
  return [
    {
      code: "DEC-01",
      decision: tx(
        "404 Not Found em vez de 403 Forbidden em recurso alheio",
        "404 Not Found instead of 403 Forbidden on foreign resources"
      ),
      reason: tx(
        "Devolver 403 revela a um invasor que aquele identificador existe no banco, viabilizando varredura sequencial.",
        "Returning 403 tells an attacker that the identifier exists in the database, enabling sequential enumeration."
      ),
      effect: tx(
        "Todas as queries filtram estritamente por userId (findByIdAndUserId) e o isolamento é provado em UserIsolationIntegrationTest.",
        "All queries strictly filter by userId (findByIdAndUserId), and isolation is proven in UserIsolationIntegrationTest."
      ),
      artifact: "UserIsolationIntegrationTest.java",
    },
    {
      code: "DEC-02",
      decision: tx(
        "JWT somente em memória RAM do BFF com single-flight",
        "In-memory BFF RAM-only JWT with single-flight refresh"
      ),
      reason: tx(
        "Gravar token em localStorage ou cookie acessível abre superfície imediata para roubo por XSS no navegador.",
        "Storing tokens in localStorage or accessible cookies creates an immediate attack surface for XSS token theft."
      ),
      effect: tx(
        "Zero tokens ou URLs do back-end no cliente; renovação automática 60s antes de expirar e retry único em 401.",
        "Zero tokens or back-end URLs on the client; automatic refresh 60s before expiry and single retry on 401."
      ),
      artifact: "demo-session.ts",
    },
    {
      code: "DEC-03",
      decision: "BigDecimal + NUMERIC(19,2) + CHECK (amount > 0)",
      reason: tx(
        "Tipos binários de ponto flutuante perdem precisão de centavos em conciliações e somatórios mensais.",
        "Binary floating-point types lose cent-level accuracy in reconciliations and monthly totals."
      ),
      effect: tx(
        "Exatidão decimal garantida tanto por Bean Validation na entrada HTTP quanto por constraint estrutural no PostgreSQL.",
        "Decimal exactness enforced both by Bean Validation on HTTP input and by a structural constraint in PostgreSQL."
      ),
      artifact: "V1__init.sql · Transaction.java",
    },
    {
      code: "DEC-04",
      decision: tx(
        "Clock injetável na API + período de referência único",
        "Injectable Clock in the API + single reference period"
      ),
      reason: tx(
        "Chamar LocalDate.now() direto nos serviços faz testes flutuarem e causa divergência entre UTC da nuvem e telas locais.",
        "Calling LocalDate.now() directly in services makes tests flaky and causes drift between cloud UTC and local UIs."
      ),
      effect: tx(
        "Regra de despesa futura (422) torna-se determinística e todos os módulos compartilham o mesmo fechamento em America/Sao_Paulo.",
        "The future-expense rule (422) becomes deterministic and all modules share the same America/Sao_Paulo cutoff."
      ),
      artifact: "ClockConfig.java · use-reference-period.ts",
    },
    {
      code: "DEC-05",
      decision: tx(
        "X-BFF-Secret + DemoReadOnlyFilter + /register off em prod",
        "X-BFF-Secret + DemoReadOnlyFilter + /register disabled in prod"
      ),
      reason: tx(
        "Em hospedagem gratuita a API pode ter URL acessível externamente; depender só de trava no BFF deixaria contorno possível.",
        "On free hosting, the API URL may be publicly reachable; relying solely on a BFF lock would leave a bypass open."
      ),
      effect: tx(
        "Chamadas diretas sem segredo constante ou tentativas de mutação da conta demo recebem 403 na camada Servlet Java.",
        "Direct calls without the constant-time secret or write attempts on the demo account receive 403 in the Java Servlet layer."
      ),
      artifact: "BffSecretFilter.java · DemoReadOnlyFilter.java",
    },
    {
      code: "DEC-06",
      decision: tx(
        "Flyway (V1–V11 com INCLUDE) + @EntityGraph + open-in-view=false",
        "Flyway (V1–V11 with INCLUDE) + @EntityGraph + open-in-view=false"
      ),
      reason: tx(
        "Sem índices de cobertura nem carregamento explícito, agregações sobre milhares de lançamentos geram N+1 silencioso.",
        "Without covering indexes or explicit fetching, aggregations over thousands of transactions trigger silent N+1 queries."
      ),
      effect: tx(
        "Paginação com header X-Total-Count e relatórios mensais previsíveis validados sobre ~3,8k registros reais.",
        "Pagination with X-Total-Count header and predictable monthly reports validated across ~3.8k real records."
      ),
      artifact: "V11__loadtest_recommended_indexes.sql",
    },
  ] as const
}

export function DecisionsSection() {
  const { tx } = useLanguage()
  const decisions = useMemo(() => getDecisions(tx), [tx])
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const railFillRef = useRef<HTMLDivElement>(null)
  const [activeIdx, setActiveIdx] = useState(0)

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia()
      const el = sectionRef.current
      const stage = stageRef.current
      const track = trackRef.current
      if (!el || !stage || !track) return

      mm.add(
        {
          desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
          mobileOrReduce: "(max-width: 1023px), (prefers-reduced-motion: reduce)",
        },
        (context) => {
          if (!context.conditions?.desktop) {
            if (!prefersReducedMotion()) {
              gsap.from("[data-decision-card]", {
                y: 28,
                opacity: 0.12,
                stagger: 0.08,
                duration: 0.55,
                ease: "monetaEase",
                clearProps: "transform,opacity",
                scrollTrigger: {
                  trigger: track,
                  start: "clamp(top 86%)",
                  once: true,
                },
              })
            }
            return
          }

          // Trilho horizontal cinematográfico pinado no desktop (ease: "none" obrigatório com containerAnimation)
          const getDistance = () => {
            const parent = track.parentElement
            if (!parent) return Math.max(0, track.scrollWidth - stage.clientWidth)
            const cs = getComputedStyle(parent)
            const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0)
            const innerWidth = Math.max(320, parent.clientWidth - padX)
            return Math.max(0, track.scrollWidth - innerWidth)
          }

          const horizontalTween = gsap.to(track, {
            x: () => -getDistance(),
            ease: "none",
            scrollTrigger: {
              id: "decisions-horizontal",
              trigger: stage,
              pin: true,
              scrub: 0.75,
              start: "top 68px",
              end: () => `+=${Math.max(500, getDistance())}`,
              refreshPriority: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                if (railFillRef.current) {
                  gsap.set(railFillRef.current, { scaleX: Math.max(0.06, self.progress) })
                }
                const next = Math.min(
                  DECISIONS_COUNT - 1,
                  Math.max(0, Math.round(self.progress * (DECISIONS_COUNT - 1)))
                )
                setActiveIdx(next)
              },
            },
          })

          // Destaque sutil por card via containerAnimation ao cruzar a janela de leitura
          const cards = gsap.utils.toArray<HTMLElement>("[data-decision-card]", track)
          cards.forEach((card) => {
            gsap.fromTo(
              card,
              { scale: 0.96, opacity: 0.72 },
              {
                scale: 1,
                opacity: 1,
                ease: "power2.out",
                scrollTrigger: {
                  containerAnimation: horizontalTween,
                  trigger: card,
                  start: "left 92%",
                  end: "left 66%",
                  scrub: 0.4,
                },
              }
            )
          })

          // Recalcula triggers irmãos (ex: Navbar e seções inferiores) com a altura do pin-spacer
          requestAnimationFrame(() => ScrollTrigger.refresh())
        }
      )

      return () => mm.revert()
    },
    { scope: sectionRef }
  )

  const jumpToDecision = contextSafe((idx: number) => {
    const clamped = Math.max(0, Math.min(DECISIONS_COUNT - 1, idx))
    setActiveIdx(clamped)
    const st = ScrollTrigger.getById("decisions-horizontal")
    if (!st) {
      const target = sectionRef.current?.querySelectorAll("[data-decision-card]")?.[clamped]
      if (target) {
        const y = target.getBoundingClientRect().top + window.scrollY - 84
        scrollToSection(Math.max(0, y), 0)
      }
      return
    }
    const targetY = st.start + (st.end - st.start) * (clamped / (DECISIONS_COUNT - 1))
    scrollToSection(targetY, 0)
  })

  return (
    <section id="decisoes" ref={sectionRef} className="scroll-mt-20 py-14 lg:py-0">
      <div ref={stageRef} className="w-full overflow-hidden lg:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                {tx(
                  "Decisões de engenharia e trade-offs",
                  "Engineering decisions & trade-offs"
                )}
              </h2>
              <p className="mt-2 max-w-[58ch] text-sm text-muted-foreground">
                {tx(
                  "Role ou navegue pelo trilho horizontal: cada escolha resolve um risco real de produção no formato decisão → motivo → efeito.",
                  "Scroll or step through the horizontal rail: each choice addresses a real production risk in a decision → reason → effect format."
                )}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="mr-1 font-mono text-xs text-primary">
                0{activeIdx + 1} / 0{decisions.length}
              </span>
              <button
                type="button"
                onClick={() => jumpToDecision(activeIdx - 1)}
                disabled={activeIdx === 0}
                aria-label={tx("Decisão anterior", "Previous decision")}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-secondary/80 text-foreground transition-colors hover:bg-secondary disabled:opacity-40"
              >
                <ArrowLeft size={15} />
              </button>
              <button
                type="button"
                onClick={() => jumpToDecision(activeIdx + 1)}
                disabled={activeIdx === decisions.length - 1}
                aria-label={tx("Próxima decisão", "Next decision")}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-secondary/80 text-foreground transition-colors hover:bg-secondary disabled:opacity-40"
              >
                <ArrowRight size={15} />
              </button>
            </div>
          </div>

          {/* Trilho progressivo ligado ao ScrollTrigger */}
          <div
            aria-hidden="true"
            className="mb-6 hidden h-[3px] w-full overflow-hidden rounded-full bg-secondary lg:block"
          >
            <div
              ref={railFillRef}
              style={{ transform: "scaleX(0.16)", transformOrigin: "left center" }}
              className="h-full w-full rounded-full bg-primary will-change-transform"
            />
          </div>

          <div
            ref={trackRef}
            className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:flex lg:w-max lg:flex-nowrap lg:gap-6"
          >
            {decisions.map((item, idx) => {
              const isActive = idx === activeIdx
              return (
                <article
                  key={item.code}
                  data-decision-card
                  className={`flex flex-col justify-between rounded-2xl border bg-card p-6 transition-colors lg:w-[440px] lg:shrink-0 lg:p-7 ${
                    isActive ? "border-primary/50" : "border-border"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 pb-3 font-mono text-xs">
                      <span className="font-semibold text-primary">{item.code}</span>
                      <span className="truncate text-muted-foreground">{item.artifact}</span>
                    </div>

                    <h3 className="mt-2 font-heading text-lg font-semibold leading-snug text-foreground sm:text-xl">
                      {item.decision}
                    </h3>

                    <div className="mt-4">
                      <span className="font-mono text-xs font-semibold text-muted-foreground">
                        {tx("Por quê:", "Why:")}
                      </span>
                      <p className="mt-1 max-w-[44ch] text-xs leading-relaxed text-muted-foreground sm:text-sm">
                        {item.reason}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-4">
                    <span className="font-mono text-xs font-semibold text-success">
                      {tx("Efeito verificado:", "Verified effect:")}
                    </span>
                    <p className="mt-1 max-w-[44ch] text-xs leading-relaxed text-foreground/90">
                      {item.effect}
                    </p>
                  </div>
                </article>
              )
            })}
          </div>

          <div className="mt-6 hidden flex-wrap items-center justify-center gap-2 lg:flex">
            {decisions.map((item, idx) => (
              <button
                key={item.code}
                type="button"
                onClick={() => jumpToDecision(idx)}
                aria-label={tx(
                  `Ir para ${item.code}: ${item.decision}`,
                  `Go to ${item.code}: ${item.decision}`
                )}
                className={`rounded-md px-2.5 py-1 font-mono text-xs transition-colors ${
                  idx === activeIdx
                    ? "bg-primary font-semibold text-primary-foreground"
                    : "bg-secondary/70 text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                {item.code}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

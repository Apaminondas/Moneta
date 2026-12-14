import { useMemo, useRef } from "react"
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap"
import { useLanguage } from "@/lib/i18n"

function getPainPoints(tx: (pt: string, en: string) => string) {
  return [
    {
      id: "precision",
      tag: tx("PRECISÃO", "PRECISION"),
      title: tx(
        "Erro monetário silencioso em ponto flutuante",
        "Floating-point silent monetary errors"
      ),
      cause: tx(
        "Soma e rateio com float ou double acumulam diferença de centavos em conciliações e tetos mensais.",
        "Summing and splitting with float or double accumulates cent-level drift across reconciliations and monthly caps."
      ),
      answer: tx(
        "BigDecimal na API + NUMERIC(19,2) e CHECK (amount > 0) direto no PostgreSQL 16.",
        "BigDecimal in the API + NUMERIC(19,2) and CHECK (amount > 0) directly in PostgreSQL 16."
      ),
    },
    {
      id: "isolation",
      tag: tx("ISOLAMENTO", "ISOLATION"),
      title: tx(
        "Vazamento entre contas (IDOR por enumeração)",
        "Cross-account data leak (IDOR enumeration)"
      ),
      cause: tx(
        "Queries sem filtro de tenant ou respostas 403 Forbidden revelam quais IDs existem no banco.",
        "Queries without a tenant filter or 403 Forbidden responses reveal which IDs exist in the database."
      ),
      answer: tx(
        "Filtro obrigatório por userId no repositório, retornando 404 Not Found para registro alheio.",
        "Mandatory userId filter in the repository, returning 404 Not Found for another user's record."
      ),
    },
    {
      id: "credentials",
      tag: tx("CREDENCIAIS", "CREDENTIALS"),
      title: tx(
        "Token JWT e URL interna expostos no navegador",
        "JWT token and internal URL exposed in the browser"
      ),
      cause: tx(
        "SPAs tradicionais salvam JWT em localStorage ou cookies acessíveis via XSS.",
        "Traditional SPAs store JWTs in localStorage or cookies accessible via XSS."
      ),
      answer: tx(
        "Proxy BFF na mesma origem (/bff/*) mantendo o JWT apenas na memória RAM do servidor.",
        "Same-origin BFF proxy (/bff/*) keeping the JWT strictly in server RAM."
      ),
    },
    {
      id: "determinism",
      tag: tx("DETERMINISMO", "DETERMINISM"),
      title: tx(
        "Totais divergentes entre servidor UTC e tela local",
        "Mismatched totals between UTC server and local UI"
      ),
      cause: tx(
        "Uso direto de LocalDate.now() desalinhava o mês ativo e o saldo entre módulos.",
        "Direct calls to LocalDate.now() caused the active month and balance to drift across modules."
      ),
      answer: tx(
        "Clock injetável nos serviços Java e período único em America/Sao_Paulo no SSR.",
        "Injectable Clock in Java services and a single America/Sao_Paulo period during SSR."
      ),
    },
  ] as const
}

export function ProblemSection() {
  const { tx } = useLanguage()
  const painPoints = useMemo(() => getPainPoints(tx), [tx])
  const sectionRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      const el = sectionRef.current
      if (!el) return

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Barra vertical contínua ligada ao scroll enquanto o leitor passa pelos 4 riscos
        gsap.fromTo(
          ".problem-spine-fill",
          { drawSVG: "0% 0%" },
          {
            drawSVG: "0% 100%",
            ease: "none",
            scrollTrigger: {
              trigger: ".problem-list-col",
              start: "clamp(top 70%)",
              end: "clamp(bottom 55%)",
              scrub: 0.45,
            },
          }
        )

        const cards = gsap.utils.toArray<HTMLElement>("[data-problem-card]", el)
        cards.forEach((card) => {
          const drawLine = card.querySelector(".problem-card-line")
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: card,
              start: "clamp(top 86%)",
              once: true,
            },
          })

          tl.from(card, {
            y: 36,
            scale: 0.97,
            opacity: 0.08,
            duration: 0.62,
            ease: "monetaEase",
            clearProps: "transform,opacity",
          })

          if (drawLine) {
            tl.fromTo(
              drawLine,
              { drawSVG: "0% 0%" },
              { drawSVG: "0% 100%", duration: 0.55, ease: "monetaEase" },
              "<0.1"
            )
          }
        })

        // Marcadores laterais do trilho esquerdo acendem quando cada card atinge o centro
        const railDots = gsap.utils.toArray<HTMLElement>("[data-problem-dot]", el)
        cards.forEach((card, idx) => {
          const dot = railDots[idx]
          if (!dot) return
          ScrollTrigger.create({
            trigger: card,
            start: "top 62%",
            end: "bottom 42%",
            onEnter: () => gsap.to(dot, { backgroundColor: "var(--primary)", scale: 1.2, duration: 0.2 }),
            onEnterBack: () => gsap.to(dot, { backgroundColor: "var(--primary)", scale: 1.2, duration: 0.2 }),
            onLeave: () => gsap.to(dot, { backgroundColor: "var(--success)", scale: 1, duration: 0.2 }),
            onLeaveBack: () => gsap.to(dot, { backgroundColor: "var(--border)", scale: 1, duration: 0.2 }),
          })
        })
      })

      return () => mm.revert()
    },
    { scope: sectionRef }
  )

  return (
    <section id="problema" ref={sectionRef} className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
        <div className="lg:sticky lg:top-28">
          <h2 className="font-heading text-3xl font-semibold leading-[1.12] tracking-tight text-foreground sm:text-4xl">
            {tx(
              "Quatro pontos onde CRUDs comuns quebram em produção.",
              "Four places where typical CRUDs break in production."
            )}
          </h2>
          <p className="mt-3 max-w-[44ch] text-sm leading-relaxed text-muted-foreground">
            {tx(
              "Cada vulnerabilidade ou erro silencioso abaixo definiu uma regra de banco, segurança ou estado antes da interface existir.",
              "Each vulnerability or silent bug below defined a database, security, or state rule before the UI even existed."
            )}
          </p>

          {/* Espinha vetorial scrubbed conectando os 4 pontos */}
          <div className="relative mt-8 pl-6">
            <svg
              aria-hidden="true"
              viewBox="0 0 4 160"
              preserveAspectRatio="none"
              className="absolute bottom-2 left-2 top-2 h-[calc(100%-16px)] w-[3px]"
            >
              <line x1="2" y1="0" x2="2" y2="160" stroke="var(--border)" strokeWidth="2" />
              <line
                className="problem-spine-fill"
                x1="2"
                y1="0"
                x2="2"
                y2="160"
                stroke="var(--primary)"
                strokeWidth="2.5"
              />
            </svg>

            <ul className="space-y-4 font-mono text-xs">
              {painPoints.map((item) => (
                <li key={item.id} className="relative flex items-center gap-3 text-muted-foreground">
                  <span
                    data-problem-dot
                    aria-hidden="true"
                    className="absolute -left-[21px] h-2.5 w-2.5 rounded-full bg-border"
                  />
                  <span className="text-foreground/90">{item.tag}</span>
                  <span className="truncate text-muted-foreground/75">— {item.title.split(" ")[0]}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="problem-list-col space-y-5">
          {painPoints.map((item) => (
            <article
              key={item.id}
              data-problem-card
              className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 sm:p-7"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 100 2"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] w-full"
              >
                <line
                  className="problem-card-line"
                  x1="0"
                  y1="1"
                  x2="100"
                  y2="1"
                  stroke="var(--primary)"
                  strokeOpacity="0.8"
                  strokeWidth="2"
                />
              </svg>

              <h3 className="font-heading text-lg font-semibold text-foreground sm:text-xl">
                {item.title}
              </h3>

              <div className="mt-2 flex flex-wrap items-center gap-3 font-mono text-xs">
                <span className="font-semibold text-primary">{item.tag}</span>
                <span className="text-border">·</span>
                <span className="text-success">
                  {tx("Mitigado no código", "Mitigated in code")}
                </span>
              </div>

              <p className="mt-2.5 max-w-[54ch] text-sm leading-relaxed text-muted-foreground">
                {item.cause}
              </p>

              <div className="mt-4 border-t border-border/80 pt-3.5">
                <p className="max-w-[54ch] font-mono text-xs leading-relaxed text-foreground/90">
                  <span className="font-semibold text-success">
                    {tx("Resposta arquitetural:", "Architectural response:")}
                  </span>{" "}
                  {item.answer}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

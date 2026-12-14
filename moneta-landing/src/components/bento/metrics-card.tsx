import { useMemo, useRef } from "react"
import { RotateCcw } from "lucide-react"
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap"
import { useLanguage } from "@/lib/i18n"

function getMetrics(tx: (pt: string, en: string) => string) {
  return [
    {
      id: "controllers",
      value: 12,
      label: tx("Controllers REST", "REST Controllers"),
      detail: tx(
        "Cobertura completa de contas, orçamento, previsão e PDF",
        "Full coverage for accounts, budget, forecast, and PDF"
      ),
      tone: "text-primary",
    },
    {
      id: "tests",
      value: 90,
      label: tx("Testes Java", "Java Tests"),
      detail: tx(
        "17 suítes executáveis (18 arquivos) com Testcontainers Postgres 16",
        "17 runnable suites (18 files) with Testcontainers Postgres 16"
      ),
      tone: "text-success",
    },
    {
      id: "migrations",
      value: 11,
      label: tx("Migrations Flyway", "Flyway Migrations"),
      detail: tx(
        "Versionamento V1–V11 com NUMERIC(19,2) e índices de cobertura",
        "V1–V11 schema versioning with NUMERIC(19,2) and covering indexes"
      ),
      tone: "text-foreground",
    },
    {
      id: "playwright",
      value: 32,
      label: tx("Checks E2E Playwright", "Playwright E2E Checks"),
      detail: tx(
        "16 smoke + 16 baselines visuais em desktop (1440px) e mobile (375px)",
        "16 smoke + 16 visual baselines on desktop (1440px) and mobile (375px)"
      ),
      tone: "text-primary",
    },
  ] as const
}

export function MetricsCard() {
  const { tx } = useLanguage()
  const metrics = useMemo(() => getMetrics(tx), [tx])
  const cardRef = useRef<HTMLDivElement>(null)
  const badgeRef = useRef<HTMLSpanElement>(null)

  const animateCounters = (root: HTMLElement, scrambleBadge: boolean) => {
    const nodes = gsap.utils.toArray<HTMLElement>("[data-metric-target]", root)
    nodes.forEach((node, idx) => {
      const target = Number(node.dataset.metricTarget || "0")
      const proxy = { val: 0 }
      gsap.to(proxy, {
        val: target,
        duration: 0.85,
        delay: idx * 0.06,
        ease: "power2.out",
        snap: { val: 1 },
        overwrite: true,
        onUpdate: () => {
          node.textContent = String(proxy.val)
        },
      })
    })

    if (scrambleBadge && badgeRef.current) {
      gsap.to(badgeRef.current, {
        duration: 0.45,
        scrambleText: {
          text: "mvnw verify OK",
          chars: "01OKVERIFY",
          speed: 0.8,
        },
      })
    }
  }

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia()
      const el = cardRef.current
      if (!el) return

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        ScrollTrigger.create({
          trigger: el,
          start: "clamp(top 85%)",
          once: true,
          onEnter: () => animateCounters(el, true),
        })
      })

      return () => mm.revert()
    },
    { scope: cardRef }
  )

  const handleReplay = contextSafe(() => {
    if (!cardRef.current || prefersReducedMotion()) return
    animateCounters(cardRef.current, true)
  })

  return (
    <div
      ref={cardRef}
      className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <span className="font-heading text-sm font-semibold text-foreground">
          {tx("Indicadores Verificados", "Verified Metrics")}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReplay}
            aria-label={tx("Reexecutar contagem dos indicadores", "Replay metrics counter")}
            title={tx("Reexecutar contagem", "Replay counter")}
            className="inline-flex items-center gap-1 rounded-md border border-border/80 bg-secondary/70 px-2.5 py-1 font-mono text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <RotateCcw size={12} />
            {tx("Animar", "Replay")}
          </button>
          <span
            ref={badgeRef}
            className="rounded-full bg-success/15 px-2.5 py-1 font-mono text-xs font-medium text-success"
          >
            mvnw verify OK
          </span>
        </div>
      </div>

      <div className="grid flex-1 grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-y-0">
        {metrics.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={handleReplay}
            className={`group flex flex-col justify-between p-4 text-left transition-colors hover:bg-secondary/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${
              idx % 2 === 0 ? "sm:border-r sm:border-border" : ""
            } ${idx < 2 ? "sm:border-b sm:border-border" : ""}`}
          >
            <div>
              <div
                className={`font-heading text-3xl font-semibold tracking-tight tabular-nums ${item.tone}`}
              >
                <span data-metric-target={item.value} className="inline-block tabular-nums">
                  {item.value}
                </span>
              </div>
              <div className="mt-1 text-sm font-medium text-foreground">{item.label}</div>
            </div>
            <p className="mt-2 max-w-[34ch] text-xs leading-relaxed text-muted-foreground">
              {item.detail}
            </p>
          </button>
        ))}
      </div>
    </div>
  )
}

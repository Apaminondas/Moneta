import { useEffect, useMemo, useRef, useState } from "react"
import { Pause, Play, RotateCcw } from "lucide-react"
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap"
import { useLanguage } from "@/lib/i18n"

const LOG_LINES_COUNT = 12

function getLogLines(tx: (pt: string, en: string) => string): string[] {
  return [
    "> BFF -> POST /api/auth/login [X-BFF-Secret: verified]",
    tx(
      "> STATUS: 200 OK · JWT armazenado apenas em RAM",
      "> STATUS: 200 OK · JWT stored strictly in RAM"
    ),
    "> ---",
    "> BFF -> POST /api/transactions [Bearer <ram-token>]",
    tx(
      "> body: { descricao: 'Folha & Encargos', valor: 18400.00, tipo: 'EXPENSE' }",
      "> body: { description: 'Payroll & Benefits', amount: 18400.00, type: 'EXPENSE' }"
    ),
    tx(
      "> STATUS: 201 Created · NUMERIC(19,2) validado",
      "> STATUS: 201 Created · NUMERIC(19,2) validated"
    ),
    "> ---",
    "> BFF -> GET /api/summary/monthly?year=2026&month=10",
    "> STATUS: 200 OK · totalIncome: 371043.00 · balance: 55519.00",
    "> ---",
    "> BFF -> GET /api/reports/monthly/pdf?year=2026&month=10",
    "> STATUS: 200 OK · Content-Type: application/pdf (Gzip)",
  ]
}

const MAX_VISIBLE = 9

export function TerminalCard() {
  const { locale, tx } = useLanguage()
  const logLines = useMemo(() => getLogLines(tx), [tx])
  const cardRef = useRef<HTMLDivElement>(null)
  const latestLineRef = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  const [count, setCount] = useState(4)
  const [paused, setPaused] = useState(false)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      const el = cardRef.current
      if (!el) return

      // Pausa loops automaticamente quando fora da viewport (animate.md)
      ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        onEnter: () => setInView(true),
        onLeave: () => setInView(false),
        onEnterBack: () => setInView(true),
        onLeaveBack: () => setInView(false),
      })

      mm.add("(prefers-reduced-motion: reduce)", () => {
        setCount(LOG_LINES_COUNT)
      })

      return () => mm.revert()
    },
    { scope: cardRef }
  )

  useEffect(() => {
    if (!inView || paused || prefersReducedMotion()) return
    const id = window.setInterval(() => {
      setCount((c) => (c >= LOG_LINES_COUNT + 2 ? 2 : c + 1))
    }, 900)
    return () => window.clearInterval(id)
  }, [inView, paused])

  const clamped = Math.min(count, logLines.length)
  const visible = logLines.slice(Math.max(0, clamped - MAX_VISIBLE), clamped)

  // ScrambleText rápido na entrada da linha mais recente do terminal
  useEffect(() => {
    if (!latestLineRef.current || prefersReducedMotion()) return
    const latestText = visible[visible.length - 1]
    if (!latestText || latestText === "> ---") return
    const tween = gsap.fromTo(
      latestLineRef.current,
      { opacity: 0.7 },
      {
        opacity: 1,
        duration: 0.28,
        scrambleText: { text: latestText, chars: "01>:/-", speed: 0.85 },
      }
    )
    return () => {
      tween.kill()
    }
  }, [clamped, locale])

  return (
    <div
      ref={cardRef}
      className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-primary" />
            <span className="h-2.5 w-2.5 rounded-full bg-success" />
            <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/40" />
          </div>
          <span className="font-heading text-sm font-semibold text-foreground">
            {tx("Ciclo BFF → API", "BFF → API Cycle")}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPaused((prev) => !prev)}
            aria-label={
              paused
                ? tx("Retomar fluxo de logs", "Resume log stream")
                : tx("Pausar fluxo de logs", "Pause log stream")
            }
            className="inline-flex items-center gap-1 rounded-md border border-border/80 bg-secondary/70 px-2.5 py-1 font-mono text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            {paused ? <Play size={12} /> : <Pause size={12} />}
            {paused ? "Play" : tx("Pausar", "Pause")}
          </button>
          <button
            type="button"
            onClick={() => {
              setPaused(false)
              setCount(1)
            }}
            aria-label={tx("Reiniciar simulação do terminal", "Restart terminal simulation")}
            className="inline-flex items-center gap-1 rounded-md border border-border/80 bg-secondary/70 px-2.5 py-1 font-mono text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <RotateCcw size={12} />
            Replay
          </button>
        </div>
      </div>

      <div className="min-h-[260px] flex-1 bg-background/60 p-4 font-mono text-xs leading-relaxed text-foreground/90">
        {visible.map((line, i) => {
          const isSuccess = line.includes("STATUS: 200") || line.includes("STATUS: 201")
          const isRequest = line.startsWith("> BFF ->")
          const isLatest = i === visible.length - 1
          return (
            <div
              key={`${locale}-${line}-${clamped - visible.length + i}`}
              ref={isLatest ? latestLineRef : undefined}
              className={`break-words py-0.5 transition-opacity ${
                isSuccess
                  ? "font-medium text-success"
                  : isRequest
                    ? "text-primary"
                    : "text-muted-foreground"
              } ${isLatest ? "opacity-100" : "opacity-90"}`}
            >
              {line}
            </div>
          )
        })}
        <span className="mt-1 inline-block h-3.5 w-1.5 animate-blink rounded-[1px] bg-primary align-middle" />
      </div>
    </div>
  )
}

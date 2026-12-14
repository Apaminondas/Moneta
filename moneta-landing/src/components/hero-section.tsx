import { useEffect, useMemo, useRef, useState } from "react"
import { ArrowDown, ExternalLink, Monitor } from "lucide-react"
import {
  gsap,
  prefersReducedMotion,
  ScrollTrigger,
  scrollToSection,
  SplitText,
  useGSAP,
} from "@/lib/gsap"
import { DashboardShowcase } from "./dashboard-showcase"
import { GitHubCta, PendingDestinationBanner } from "./github-action"
import { hasConfiguredUrl, SITE_LINKS } from "@/config/links"
import { useLanguage } from "@/lib/i18n"

interface PipelineStep {
  id: string
  num: string
  step: string
  sub: string
  telemetry: string
  shieldState: "edge" | "bff" | "guard" | "db"
}

function getPipelineSteps(tx: (pt: string, en: string) => string): PipelineStep[] {
  return [
    {
      id: "browser",
      num: "01",
      step: tx("Navegador", "Browser"),
      sub: tx("Zero JWT · Zero segredo", "Zero JWT · Zero secrets"),
      telemetry: tx(
        "01 Navegador → Envia requisição na mesma origem, sem JWT.",
        "01 Browser → Sends same-origin request with no JWT."
      ),
      shieldState: "edge",
    },
    {
      id: "bff",
      num: "02",
      step: "Next.js 16 BFF",
      sub: "RAM Token + /bff/*",
      telemetry: tx(
        "02 Next.js 16 BFF → Injeta Bearer JWT e X-BFF-Secret no servidor.",
        "02 Next.js 16 BFF → Injects Bearer JWT and X-BFF-Secret server-side."
      ),
      shieldState: "bff",
    },
    {
      id: "spring",
      num: "03",
      step: "Spring Boot 3.5",
      sub: tx("BigDecimal + Readonly prod", "BigDecimal + Read-only prod"),
      telemetry: tx(
        "03 Spring Boot 3.5 → Valida userId e aplica DEMO_READ_ONLY.",
        "03 Spring Boot 3.5 → Validates userId and enforces DEMO_READ_ONLY."
      ),
      shieldState: "guard",
    },
    {
      id: "postgres",
      num: "04",
      step: "PostgreSQL 16",
      sub: "Flyway V1–V11 · NUMERIC(19,2)",
      telemetry: tx(
        "04 PostgreSQL 16 → Grava NUMERIC(19,2) com índices INCLUDE.",
        "04 PostgreSQL 16 → Persists NUMERIC(19,2) with INCLUDE indexes."
      ),
      shieldState: "db",
    },
  ]
}

// Formas SVG compatíveis para MorphSVGPlugin indicando o estágio de segurança do pipeline
const MORPH_SHIELD_OUTLINE = "M12 2L4 5.5v5.5c0 5 3.4 9.5 8 11 4.6-1.5 8-6 8-11V5.5L12 2z"
const MORPH_CHECK_CORE = "M9 12.2l2.1 2.1 4.4-4.6"
const MORPH_NODE_PULSE = "M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z"

function ApiFlowDiagram() {
  const { tx } = useLanguage()
  const steps = useMemo(() => getPipelineSteps(tx), [tx])
  const containerRef = useRef<HTMLDivElement>(null)
  const packetRef = useRef<SVGCircleElement>(null)
  const morphIconRef = useRef<SVGPathElement>(null)
  const stageBadgeRef = useRef<HTMLSpanElement>(null)
  const telemetryRef = useRef<HTMLParagraphElement>(null)
  const packetTlRef = useRef<gsap.core.Timeline | null>(null)
  const [pinnedStep, setPinnedStep] = useState<number | null>(null)
  const [autoStep, setAutoStep] = useState(0)

  const activeIndex = pinnedStep ?? autoStep

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia()
      const el = containerRef.current
      if (!el) return

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // 1. DrawSVG nos conectores entre módulos e no barramento inferior contínuo
        const introTl = gsap.timeline({ defaults: { ease: "monetaEase" } })
        introTl
          .from(".pipeline-node", {
            y: 12,
            scale: 0.98,
            stagger: 0.08,
            duration: 0.45,
            clearProps: "transform",
          })
          .fromTo(
            ".pipeline-draw-connector",
            { drawSVG: "0% 0%" },
            { drawSVG: "0% 100%", stagger: 0.09, duration: 0.42 },
            "<0.12"
          )
          .fromTo(
            "#moneta-bus-path",
            { drawSVG: "0% 0%" },
            { drawSVG: "0% 100%", duration: 0.65 },
            "<0.08"
          )

        // 2. MotionPathPlugin conduzindo o pacote ao longo do barramento + sincronia de etapa
        if (packetRef.current) {
          const packetTl = gsap.timeline({ repeat: -1, repeatDelay: 0.45 })
          packetTl
            .call(() => setAutoStep(0), [], 0)
            .to(packetRef.current, {
              motionPath: {
                path: "#moneta-bus-path",
                align: "#moneta-bus-path",
                alignOrigin: [0.5, 0.5],
              },
              duration: 5.4,
              ease: "none",
            })
            .call(() => setAutoStep(1), [], 1.55)
            .call(() => setAutoStep(2), [], 3.15)
            .call(() => setAutoStep(3), [], 4.75)

          packetTlRef.current = packetTl

          ScrollTrigger.create({
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            onEnter: () => {
              if (pinnedStep === null) packetTl.play()
            },
            onLeave: () => packetTl.pause(),
            onEnterBack: () => {
              if (pinnedStep === null) packetTl.play()
            },
            onLeaveBack: () => packetTl.pause(),
          })
        }
      })

      return () => mm.revert()
    },
    { scope: containerRef }
  )

  // Pausa/retoma o pacote no MotionPath quando o visitante fixa uma etapa manualmente
  useEffect(() => {
    const tl = packetTlRef.current
    if (!tl) return
    if (pinnedStep !== null) {
      tl.pause()
      const progressTargets = [0.02, 0.34, 0.67, 0.98]
      gsap.to(tl, {
        progress: progressTargets[pinnedStep] ?? 0,
        duration: 0.35,
        ease: "monetaEase",
      })
    } else if (!prefersReducedMotion()) {
      tl.play()
    }
  }, [pinnedStep])

  // ScrambleText apenas no selo curto + slide limpo na legenda + MorphSVG no escudo
  useEffect(() => {
    if (prefersReducedMotion()) return

    if (stageBadgeRef.current) {
      gsap.to(stageBadgeRef.current, {
        duration: 0.28,
        scrambleText: {
          text: `STAGE 0${activeIndex + 1}/04`,
          chars: "01234/STAGE",
          speed: 0.9,
        },
      })
    }

    if (telemetryRef.current) {
      gsap.fromTo(
        telemetryRef.current,
        { y: 3, opacity: 0.45 },
        { y: 0, opacity: 1, duration: 0.24, ease: "monetaEase", clearProps: "transform,opacity" }
      )
    }

    if (morphIconRef.current) {
      const targetShape = activeIndex >= 2 ? MORPH_CHECK_CORE : MORPH_NODE_PULSE
      gsap.to(morphIconRef.current, {
        duration: 0.36,
        ease: "monetaEase",
        morphSVG: { shape: targetShape, type: "rotational" },
      })
    }
  }, [activeIndex])

  const handleTogglePin = contextSafe((idx: number) => {
    setPinnedStep((prev) => (prev === idx ? null : idx))
  })

  const boxW = 280
  const boxH = 86
  const gap = 24
  const total = steps.length * boxW + (steps.length - 1) * gap
  const busY = 102

  return (
    <div ref={containerRef} className="w-full">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0 text-primary"
          >
            <path
              d={MORPH_SHIELD_OUTLINE}
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              ref={morphIconRef}
              d={MORPH_NODE_PULSE}
              stroke="var(--success)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="font-mono text-xs text-muted-foreground">
            {activeIndex >= 2
              ? tx("Trava dupla ativa (BFF + API)", "Dual lock active (BFF + API)")
              : tx("Origem isolada sem token", "Tokenless isolated origin")}
          </span>
        </div>

        <span className="font-mono text-xs text-muted-foreground">
          {pinnedStep !== null
            ? tx(
                "Etapa fixada (clique novamente para retomar)",
                "Stage pinned (click again to resume)"
              )
            : tx("Clique em 01–04 para fixar", "Click 01–04 to pin")}
        </span>
      </div>

      <svg
        viewBox={`-3 -3 ${total + 6} ${busY + 12}`}
        className="hidden w-full select-none text-foreground md:block"
        role="img"
        aria-label={tx(
          "Fluxo arquitetural animado Moneta: Navegador, BFF Next.js 16, API Spring Boot 3.5 e PostgreSQL 16",
          "Animated Moneta architecture flow: Browser, Next.js 16 BFF, Spring Boot 3.5 API, and PostgreSQL 16"
        )}
      >
        {/* Barramento contínuo conduzido por DrawSVG + MotionPath */}
        <path
          id="moneta-bus-path"
          d={`M ${boxW / 2} ${busY} L ${3 * (boxW + gap) + boxW / 2} ${busY}`}
          stroke="var(--border)"
          strokeWidth="1.5"
          fill="none"
        />

        {steps.map((item, i) => {
          const x = i * (boxW + gap)
          const centerX = x + boxW / 2
          const isActive = activeIndex === i

          return (
            <g
              key={item.id}
              onClick={() => handleTogglePin(i)}
              onMouseEnter={() => setPinnedStep(i)}
              onMouseLeave={() => setPinnedStep(null)}
              className="pipeline-node cursor-pointer"
            >
              <rect
                x={x}
                y={0}
                width={boxW}
                height={boxH}
                rx={12}
                fill={isActive ? "var(--primary)" : "var(--secondary)"}
                fillOpacity={isActive ? 0.14 : 0.48}
                stroke={isActive ? "var(--primary)" : "var(--border)"}
                strokeWidth={isActive ? 1.5 : 1}
                style={{ transition: "all 220ms cubic-bezier(0.16, 1, 0.3, 1)" }}
              />

              {/* Haste vertical ligando nó ao barramento */}
              <line
                className="pipeline-draw-connector"
                x1={centerX}
                y1={boxH}
                x2={centerX}
                y2={busY}
                stroke={isActive ? "var(--primary)" : "var(--border)"}
                strokeWidth={isActive ? 1.6 : 1.1}
              />
              <circle
                cx={centerX}
                cy={busY}
                r={isActive ? 4 : 3}
                fill={isActive ? "var(--primary)" : "var(--muted-foreground)"}
                fillOpacity={isActive ? 1 : 0.45}
              />

              <text
                x={x + 16}
                y={22}
                fill="var(--primary)"
                className="font-mono font-semibold"
                style={{ fontSize: 13 }}
              >
                {item.num}
              </text>

              <text
                x={x + 16}
                y={44}
                fill="var(--foreground)"
                className="font-heading font-semibold"
                style={{ fontSize: 15 }}
              >
                {item.step}
              </text>

              <text
                x={x + 15}
                y={66}
                fill="var(--muted-foreground)"
                className="font-mono"
                style={{ fontSize: 14 }}
              >
                {item.sub}
              </text>

              <circle
                cx={x + boxW - 16}
                cy={19}
                r={isActive ? 4.5 : 3}
                fill={isActive ? "var(--primary)" : "var(--muted-foreground)"}
                fillOpacity={isActive ? 1 : 0.45}
                style={{ transition: "all 220ms cubic-bezier(0.16, 1, 0.3, 1)" }}
              />

              {i < steps.length - 1 && (
                <g>
                  <line
                    className="pipeline-draw-connector"
                    x1={x + boxW + 6}
                    y1={boxH / 2}
                    x2={x + boxW + gap - 10}
                    y2={boxH / 2}
                    stroke={isActive ? "var(--primary)" : "var(--muted-foreground)"}
                    strokeOpacity={isActive ? 0.95 : 0.45}
                    strokeWidth={isActive ? 1.8 : 1.25}
                  />
                  <polygon
                    points={`${x + boxW + gap - 11},${boxH / 2 - 4} ${x + boxW + gap - 3},${boxH / 2} ${x + boxW + gap - 11},${boxH / 2 + 4}`}
                    fill={isActive ? "var(--primary)" : "var(--muted-foreground)"}
                    fillOpacity={isActive ? 1 : 0.6}
                  />
                </g>
              )}
            </g>
          )
        })}

        {/* Pacote de requisição conduzido por MotionPathPlugin */}
        <circle
          ref={packetRef}
          r={4.5}
          cx={boxW / 2}
          cy={busY}
          fill="var(--primary)"
        />
      </svg>

      <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:hidden">
        {steps.map((item, idx) => {
          const isActive = activeIndex === idx
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => handleTogglePin(idx)}
                className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                  isActive
                    ? "border-primary/60 bg-primary/10"
                    : "border-border/80 bg-secondary/40"
                }`}
              >
                <div>
                  <p className="font-heading text-sm font-semibold text-foreground">
                    <span className="mr-1.5 font-mono text-xs text-primary">{item.num}</span>
                    {item.step}
                  </p>
                  <p className="font-mono text-xs text-muted-foreground">{item.sub}</p>
                </div>
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    isActive ? "bg-primary" : "bg-muted-foreground/40"
                  }`}
                />
              </button>
            </li>
          )
        })}
      </ol>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <span
            ref={stageBadgeRef}
            className="rounded-md bg-secondary px-2 py-0.5 font-mono text-xs font-semibold text-primary"
          >
            STAGE 0{activeIndex + 1}/04
          </span>
          <p ref={telemetryRef} className="max-w-[64ch] font-mono text-xs leading-relaxed text-muted-foreground">
            {steps[activeIndex].telemetry}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {steps.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => handleTogglePin(idx)}
              aria-label={tx(
                `Inspecionar etapa ${s.num}: ${s.step}`,
                `Inspect stage ${s.num}: ${s.step}`
              )}
              className={`rounded-md px-2.5 py-1 font-mono text-xs transition-colors ${
                activeIndex === idx
                  ? "bg-primary/20 font-semibold text-primary"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              {s.num}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export function HeroSection() {
  const { locale, tx } = useLanguage()
  const heroRef = useRef<HTMLElement>(null)
  const headlineRef = useRef<HTMLHeadingElement>(null)
  const dotRef = useRef<HTMLSpanElement>(null)
  const underlineRef = useRef<HTMLSpanElement>(null)
  const [githubNoticeOpen, setGithubNoticeOpen] = useState(false)
  const [previewHighlighted, setPreviewHighlighted] = useState(false)
  const liveDashboardReady = hasConfiguredUrl(SITE_LINKS.dashboardLiveUrl)

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia()
      const el = heroRef.current
      if (!el) return

      mm.add(
        {
          noReduce: "(prefers-reduced-motion: no-preference)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const reduce = context.conditions?.reduce ?? false

          if (reduce) {
            if (underlineRef.current) gsap.set(underlineRef.current, { scaleX: 1 })
            return
          }

          // SplitText com mask="lines" e autoSplit preservando a11y (aria: "auto")
          if (headlineRef.current) {
            SplitText.create(headlineRef.current, {
              type: "lines",
              mask: "lines",
              autoSplit: true,
              aria: "auto",
              onSplit(self) {
                return gsap.from(self.lines, {
                  yPercent: 105,
                  duration: 0.62,
                  stagger: 0.08,
                  ease: "monetaEase",
                  clearProps: "transform",
                })
              },
            })
          }

          const tl = gsap.timeline({ defaults: { duration: 0.5, ease: "monetaEase" } })

          tl.from(".hero-status-pill", {
            y: -8,
            opacity: 0.4,
            stagger: 0.06,
            duration: 0.36,
            clearProps: "transform,opacity",
          })
            .from(
              ".hero-pipeline-shell",
              {
                y: 14,
                duration: 0.48,
                clearProps: "transform",
              },
              "<0.12"
            )
            .from(
              ".hero-controla-group",
              {
                y: 14,
                duration: 0.45,
                clearProps: "transform",
              },
              "<0.14"
            )
            .fromTo(
              underlineRef.current,
              { scaleX: 0 },
              { scaleX: 1, duration: 0.55, ease: "monetaEase" },
              "<0.12"
            )
            .from(
              ".hero-thesis-col",
              {
                y: 12,
                opacity: 0.65,
                duration: 0.48,
                clearProps: "transform,opacity",
              },
              "<"
            )

          // Interpolação numérica nos contadores do topo
          const counterEls = gsap.utils.toArray<HTMLElement>("[data-hero-count]", el)
          counterEls.forEach((node) => {
            const targetVal = Number(node.dataset.heroCount || "0")
            const proxy = { val: 0 }
            gsap.to(proxy, {
              val: targetVal,
              duration: 0.85,
              delay: 0.18,
              ease: "power2.out",
              snap: { val: 1 },
              onUpdate: () => {
                node.textContent = String(proxy.val)
              },
            })
          })

          if (dotRef.current) {
            const dotTween = gsap.to(dotRef.current, {
              scale: 1.45,
              opacity: 0.2,
              duration: 1.1,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
            })

            ScrollTrigger.create({
              trigger: el,
              start: "top bottom",
              end: "bottom top",
              onLeave: () => dotTween.pause(),
              onEnterBack: () => dotTween.play(),
            })
          }
        }
      )

      return () => mm.revert()
    },
    { scope: heroRef }
  )

  const handleVisualExhibition = contextSafe(() => {
    scrollToSection("#preview", 76)
    setPreviewHighlighted(true)
    window.setTimeout(() => setPreviewHighlighted(false), 1800)
  })

  return (
    <section ref={heroRef} className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 md:pt-14">
      <div className="max-w-5xl">
        <h1
          key={locale}
          ref={headlineRef}
          className="font-heading text-4xl font-semibold leading-[1.06] tracking-[-0.03em] text-foreground [text-wrap:initial] sm:text-6xl lg:text-[4.25rem]"
        >
          {tx("Registra.", "Records.")}{" "}
          <span className="text-primary">{tx("Categoriza.", "Categorizes.")}</span>
        </h1>
      </div>

      <div className="hero-pipeline-shell mt-6 rounded-2xl border border-border bg-card p-4 sm:p-6">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5 items-center justify-center" aria-hidden="true">
              <span
                ref={dotRef}
                className="absolute inline-flex h-full w-full rounded-full bg-primary/60"
              />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            <h2 className="font-heading text-sm font-semibold text-foreground">
              {tx(
                "Fluxo de comunicação BFF → API → Banco",
                "Communication flow BFF → API → Database"
              )}
            </h2>
          </div>
          <span className="font-mono text-xs text-muted-foreground">
            {tx(
              "JWT em memória RAM · X-BFF-Secret em prod",
              "In-memory RAM JWT · X-BFF-Secret in prod"
            )}
          </span>
        </div>

        <ApiFlowDiagram />
      </div>

      <div className="mt-7 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="hero-controla-group space-y-4">
          <p className="font-heading text-4xl font-semibold leading-[1.04] tracking-[-0.03em] text-foreground sm:text-6xl lg:text-[4rem]">
            <span className="relative inline-block text-primary">
              {tx("Controla.", "Controls.")}
              <span
                ref={underlineRef}
                aria-hidden="true"
                style={{ transformOrigin: "left center" }}
                className="absolute -bottom-1 left-0 h-1 w-full rounded-full bg-primary/80 will-change-transform"
              />
            </span>
          </p>

          <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border/70 pt-3 font-mono text-xs">
            <div>
              <dt className="text-muted-foreground">API</dt>
              <dd className="font-semibold text-foreground">
                <span data-hero-count="12" className="tabular-nums">12</span> controllers ·{" "}
                <span data-hero-count="11" className="tabular-nums">11</span> migrations
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">
                {tx("Qualidade Back-end", "Back-end Quality")}
              </dt>
              <dd className="font-semibold text-success">
                <span data-hero-count="90" className="tabular-nums">90</span>{" "}
                {tx("testes em", "tests across")}{" "}
                <span data-hero-count="17" className="tabular-nums">17</span>{" "}
                {tx("suítes", "suites")}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">
                {tx("E2E Playwright", "Playwright E2E")}
              </dt>
              <dd className="font-semibold text-primary">
                <span data-hero-count="32" className="tabular-nums">32</span> checks (desktop + mobile)
              </dd>
            </div>
          </dl>
        </div>

        <div className="hero-thesis-col max-w-[54ch] space-y-5">
          <p className="text-base leading-relaxed text-muted-foreground sm:text-[17px]">
            {locale === "en" ? (
              <>
                Simple financial systems leak records across accounts and accumulate cent-level
                rounding errors. <strong className="font-semibold text-foreground">Moneta</strong>{" "}
                isolates every user with anti-enumeration{" "}
                <code className="font-mono text-sm text-foreground">404</code> responses, stores
                amounts in <code className="font-mono text-sm text-foreground">NUMERIC(19,2)</code>{" "}
                and keeps the JWT strictly in RAM inside the Next.js 16 BFF server.
              </>
            ) : (
              <>
                Sistemas financeiros simples vazam registros entre contas e acumulam erro de centavos.
                O <strong className="font-semibold text-foreground">Moneta</strong> isola cada usuário
                com <code className="font-mono text-sm text-foreground">404</code> anti-enumeração,
                grava valores em <code className="font-mono text-sm text-foreground">NUMERIC(19,2)</code>{" "}
                e mantém o JWT apenas na memória do servidor BFF em Next.js 16.
              </>
            )}
          </p>

          <div className="flex flex-wrap items-center gap-3.5">
            {liveDashboardReady ? (
              <a
                href={SITE_LINKS.dashboardLiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs transition-[transform,opacity] duration-150 hover:opacity-92 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Monitor size={16} />
                {tx("Ver Demo Ao Vivo", "View Live Demo")}
                <ExternalLink size={15} />
              </a>
            ) : (
              <button
                type="button"
                onClick={handleVisualExhibition}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs transition-[transform,opacity] duration-150 hover:opacity-92 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Monitor size={16} />
                {tx("Ver GIF do Dashboard", "View Dashboard GIF")}
                <ArrowDown size={15} />
              </button>
            )}

            <GitHubCta
              variant="secondary"
              label={tx("Código no GitHub", "Code on GitHub")}
              onPendingClick={() => setGithubNoticeOpen((prev) => !prev)}
            />
          </div>
        </div>
      </div>

      <PendingDestinationBanner
        open={githubNoticeOpen}
        onClose={() => setGithubNoticeOpen(false)}
      />

      <DashboardShowcase highlighted={previewHighlighted} />
    </section>
  )
}

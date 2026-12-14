import { useMemo, useRef, useState } from "react"
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap"
import { useLanguage } from "@/lib/i18n"

function getModules(tx: (pt: string, en: string) => string) {
  return [
    {
      path: "/api/transactions",
      scope: tx("Paginado · PT/EN", "Paginated · PT/EN"),
      status: tx("Protegido", "Protected"),
      detail: tx(
        "Propriedade validada por userId autenticado; IDs de terceiros retornam 404.",
        "Ownership validated by authenticated userId; third-party IDs return 404."
      ),
    },
    {
      path: "/api/budget",
      scope: tx("Teto & aderência", "Cap & adherence"),
      status: tx("Protegido", "Protected"),
      detail: tx(
        "Teto mensal calculado exclusivamente no escopo das categorias do usuário.",
        "Monthly cap calculated exclusively within the scope of the user's categories."
      ),
    },
    {
      path: "/api/forecast",
      scope: tx("Trimestres & risco", "Quarters & risk"),
      status: tx("Protegido", "Protected"),
      detail: tx(
        "Simula cenários e fatores de risco sem vazar lançamentos de outros tenants.",
        "Simulates scenarios and risk factors without leaking transactions from other tenants."
      ),
    },
    {
      path: "/api/accounts",
      scope: tx("Parceiros & agenda", "Partners & schedule"),
      status: tx("Protegido", "Protected"),
      detail: tx(
        "Contas bancárias e favores isolados em repositório com filtro obrigatório.",
        "Bank accounts and payees isolated in the repository with a mandatory filter."
      ),
    },
    {
      path: "/api/reports/monthly/pdf",
      scope: "OpenHTMLtoPDF",
      status: tx("Protegido", "Protected"),
      detail: tx(
        "Renderiza PDF no back-end após checar proprietário e bloquear SVG no upload de logo.",
        "Renders the PDF server-side after checking ownership and blocking SVG logo uploads."
      ),
    },
  ]
}

const CHECK_SHAPE = "M8.5 12.3l2.2 2.2 4.8-4.8"
const LOCK_SHAPE = "M9.5 11.2v-1.4a2.5 2.5 0 0 1 5 0v1.4"

export function StatusCard() {
  const { locale, tx } = useLanguage()
  const modules = useMemo(() => getModules(tx), [tx])
  const allowlistLabel = tx("11 allowlist BFF", "11 BFF allowlist")
  const cardRef = useRef<HTMLDivElement>(null)
  const detailRef = useRef<HTMLParagraphElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const glyphRef = useRef<SVGPathElement>(null)
  const allowlistBadgeRef = useRef<HTMLSpanElement>(null)
  const [selectedPath, setSelectedPath] = useState("/api/transactions")
  const active = modules.find((m) => m.path === selectedPath) ?? modules[0]

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia()
      if (!barRef.current || !cardRef.current) return

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          barRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.8,
            ease: "monetaEase",
            transformOrigin: "left center",
            scrollTrigger: {
              trigger: cardRef.current,
              start: "clamp(top 86%)",
              once: true,
            },
          }
        )
      })

      return () => mm.revert()
    },
    { scope: cardRef }
  )

  const handleSelect = contextSafe((path: string, idx: number) => {
    setSelectedPath(path)
    if (prefersReducedMotion()) return

    requestAnimationFrame(() => {
      if (detailRef.current) {
        gsap.fromTo(
          detailRef.current,
          { y: 3, opacity: 0.55 },
          { y: 0, opacity: 1, duration: 0.2, ease: "power2.out", clearProps: "transform,opacity" }
        )
      }
      if (glyphRef.current) {
        gsap.to(glyphRef.current, {
          duration: 0.28,
          ease: "monetaEase",
          morphSVG: { shape: idx % 2 === 0 ? CHECK_SHAPE : LOCK_SHAPE, type: "rotational" },
        })
      }
      if (allowlistBadgeRef.current) {
        gsap.to(allowlistBadgeRef.current, {
          duration: 0.3,
          scrambleText: { text: allowlistLabel, chars: "01BFF", speed: 0.9 },
        })
      }
    })
  })

  return (
    <div
      ref={cardRef}
      className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card"
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="text-success"
          >
            <path
              d="M12 2.5L4.5 5.8v5.4c0 4.8 3.2 9.1 7.5 10.5 4.3-1.4 7.5-5.7 7.5-10.5V5.8L12 2.5z"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <path
              ref={glyphRef}
              d={CHECK_SHAPE}
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="font-heading text-sm font-semibold text-foreground">
            {tx("Recursos & Isolamento Multi-Tenant", "Resources & Multi-Tenant Isolation")}
          </span>
        </div>
        <span key={locale} ref={allowlistBadgeRef} className="font-mono text-xs text-muted-foreground">
          {allowlistLabel}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div className="divide-y divide-border/70 font-mono text-xs">
          <div className="grid grid-cols-[1.5fr_1fr_auto] pb-2 text-xs font-medium text-muted-foreground">
            <span>{tx("Recurso", "Resource")}</span>
            <span>{tx("Escopo", "Scope")}</span>
            <span className="text-right">{tx("Guarda", "Guard")}</span>
          </div>
          {modules.map((m, idx) => {
            const isSelected = m.path === selectedPath
            return (
              <button
                key={m.path}
                type="button"
                onClick={() => handleSelect(m.path, idx)}
                onMouseEnter={() => handleSelect(m.path, idx)}
                className={`grid w-full grid-cols-[1.5fr_1fr_auto] items-center gap-2 rounded-md px-1.5 py-2.5 text-left transition-colors ${
                  isSelected ? "bg-primary/10" : "hover:bg-secondary/45"
                }`}
              >
                <span
                  className={`truncate font-medium ${
                    isSelected ? "text-primary" : "text-foreground"
                  }`}
                >
                  {m.path}
                </span>
                <span className="truncate font-sans text-muted-foreground">{m.scope}</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-success/15 px-2.5 py-0.5 text-xs font-medium text-success">
                  {m.status}
                </span>
              </button>
            )
          })}
        </div>

        <div className="mt-4 border-t border-border pt-3">
          <p ref={detailRef} className="mb-3 max-w-[54ch] text-xs text-muted-foreground">
            <span className="font-mono font-medium text-primary">{active.path}</span>:{" "}
            {active.detail}
          </p>

          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-medium text-muted-foreground">
              {tx(
                "Consultas filtradas por userId (anti-enumeração 404)",
                "Queries filtered by userId (404 anti-enumeration)"
              )}
            </span>
            <span className="font-mono font-semibold text-success">100%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
            <div
              ref={barRef}
              style={{ transformOrigin: "left center" }}
              className="h-full w-full rounded-full bg-success will-change-transform"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

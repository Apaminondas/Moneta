import { useMemo, useRef, useState } from "react"
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap"
import { useLanguage } from "@/lib/i18n"

function getRules(tx: (pt: string, en: string) => string) {
  return [
    {
      code: "RULE 01",
      rule: tx(
        "Valor sempre positivo (BigDecimal + CHECK > 0)",
        "Always positive amount (BigDecimal + CHECK > 0)"
      ),
      status: "400",
      tone: "border border-chart-3/35 bg-chart-3/10 text-red-700 dark:bg-background/85 dark:text-red-300",
      detail: tx(
        "Rejeita valores zero ou negativos na API (Bean Validation) e no banco PostgreSQL.",
        "Rejects zero or negative amounts at both the API (Bean Validation) and PostgreSQL layers."
      ),
    },
    {
      code: "RULE 02",
      rule: tx(
        "Despesa sem data futura via Clock injetável",
        "No future-dated expenses via injectable Clock"
      ),
      status: "422",
      tone: "border border-primary/25 bg-primary/12 text-amber-800 dark:bg-background/85 dark:text-primary",
      detail: tx(
        "Clock injetável garante determinismo nos testes de data-limite e fechamento.",
        "Injectable Clock ensures deterministic cutoff and closing-date tests."
      ),
    },
    {
      code: "RULE 03",
      rule: tx(
        "Recurso de outro usuário ocultado contra enumeração",
        "Other users' resources hidden against enumeration"
      ),
      status: "404",
      tone: "bg-secondary text-foreground",
      detail: tx(
        "Ownership checado no repositório retorna 404 em vez de 403 para não vazar IDs.",
        "Repository-level ownership checks return 404 instead of 403 so IDs are never leaked."
      ),
    },
    {
      code: "RULE 05",
      rule: tx(
        "Categoria vinculada protegida contra exclusão",
        "Linked category protected from deletion"
      ),
      status: "409",
      tone: "border border-primary/25 bg-primary/12 text-amber-800 dark:bg-background/85 dark:text-primary",
      detail: tx(
        "Impede exclusão órfã enquanto existirem lançamentos associados à categoria.",
        "Prevents orphaned deletions while transactions remain associated with the category."
      ),
    },
    {
      code: "PROD 01",
      rule: tx(
        "Chamada sem X-BFF-Secret ou via /register em prod",
        "Request without X-BFF-Secret or to /register in prod"
      ),
      status: "403",
      tone: "border border-chart-3/35 bg-chart-3/10 text-red-700 dark:bg-background/85 dark:text-red-300",
      detail: tx(
        "BffSecretFilter compara o header em tempo constante e desabilita cadastro público.",
        "BffSecretFilter compares the header in constant time and disables public sign-up."
      ),
    },
    {
      code: "PROD 02",
      rule: tx(
        "Escrita demo bloqueada no BFF e na API (DEMO_READ_ONLY)",
        "Demo writes blocked in BFF and API (DEMO_READ_ONLY)"
      ),
      status: "403",
      tone: "border border-chart-3/35 bg-chart-3/10 text-red-700 dark:bg-background/85 dark:text-red-300",
      detail: tx(
        "DemoReadOnlyFilter barra POST/PUT/DELETE do usuário demo direto na camada Servlet.",
        "DemoReadOnlyFilter blocks POST/PUT/DELETE for the demo user right at the Servlet layer."
      ),
    },
  ]
}

export function DitherCard() {
  const { tx } = useLanguage()
  const rules = useMemo(() => getRules(tx), [tx])
  const cardRef = useRef<HTMLDivElement>(null)
  const ruleDetailRef = useRef<HTMLParagraphElement>(null)
  const codeBadgeRef = useRef<HTMLSpanElement>(null)
  const [selectedCode, setSelectedCode] = useState("RULE 01")
  const activeRule = rules.find((r) => r.code === selectedCode) ?? rules[0]

  const { contextSafe } = useGSAP({ scope: cardRef })

  const handleSelectRule = contextSafe((code: string, status: string) => {
    setSelectedCode(code)
    if (prefersReducedMotion()) return

    requestAnimationFrame(() => {
      if (ruleDetailRef.current) {
        gsap.fromTo(
          ruleDetailRef.current,
          { y: 3, opacity: 0.55 },
          { y: 0, opacity: 1, duration: 0.2, ease: "power2.out", clearProps: "transform,opacity" }
        )
      }
      if (codeBadgeRef.current) {
        gsap.to(codeBadgeRef.current, {
          duration: 0.28,
          scrambleText: { text: `HTTP ${status}`, chars: "012349HTTP", speed: 0.85 },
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
        <span className="font-heading text-sm font-semibold text-foreground">
          {tx("Regras Contábeis & Blindagem Prod", "Accounting Rules & Prod Hardening")}
        </span>
        <span ref={codeBadgeRef} className="font-mono text-xs text-primary">
          HTTP {activeRule.status}
        </span>
      </div>

      <div className="flex-1 divide-y divide-border/70 px-3 py-1.5">
        {rules.map((item) => {
          const isSelected = item.code === selectedCode
          return (
            <button
              key={item.code}
              type="button"
              onClick={() => handleSelectRule(item.code, item.status)}
              onMouseEnter={() => handleSelectRule(item.code, item.status)}
              className={`flex w-full items-center justify-between gap-3 rounded-lg px-2 py-2.5 text-left transition-colors ${
                isSelected ? "bg-primary/10" : "hover:bg-secondary/45"
              }`}
            >
              <div className="min-w-0">
                <span className="font-mono text-xs font-semibold text-primary">{item.code}</span>
                <p className="truncate text-xs text-foreground/90 sm:whitespace-normal">{item.rule}</p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold ${item.tone}`}
              >
                HTTP {item.status}
              </span>
            </button>
          )
        })}
      </div>

      <div className="border-t border-border px-4 py-2.5">
        <p ref={ruleDetailRef} className="max-w-[54ch] text-xs text-muted-foreground">
          <span className="font-mono font-semibold text-foreground">{activeRule.code}:</span>{" "}
          {activeRule.detail}
        </p>
      </div>
    </div>
  )
}

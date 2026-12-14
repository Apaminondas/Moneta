import { useRef } from "react"
import { ArrowUpRight, Mail, FileText, Layers } from "lucide-react"
import { hasConfiguredUrl, SITE_LINKS } from "@/config/links"
import { gsap, SplitText, useGSAP } from "@/lib/gsap"
import { useLanguage } from "@/lib/i18n"
import { GitHubCta } from "./github-action"

export function RoadmapContactSection() {
  const { locale, tx } = useLanguage()
  const sectionRef = useRef<HTMLElement>(null)
  const bioRef = useRef<HTMLParagraphElement>(null)
  const hasLinkedin = hasConfiguredUrl(SITE_LINKS.linkedinUrl)
  const hasEmail = hasConfiguredUrl(SITE_LINKS.contactEmail)
  const hasResume = hasConfiguredUrl(SITE_LINKS.resumeUrl)
  const hasOthers = hasConfiguredUrl(SITE_LINKS.otherProjectsUrl)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      const el = sectionRef.current
      if (!el) return

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: ".roadmap-list-panel",
            start: "clamp(top 88%)",
            once: true,
          },
        })

        tl.fromTo(
          ".roadmap-spine-draw",
          { drawSVG: "0% 0%" },
          { drawSVG: "0% 100%", duration: 0.75, ease: "monetaEase" }
        ).from(
          ".planned-row-item",
          {
            x: 18,
            opacity: 0.15,
            stagger: 0.1,
            duration: 0.5,
            ease: "monetaEase",
            clearProps: "transform,opacity",
          },
          "<0.1"
        )
      })

      return () => mm.revert()
    },
    { scope: sectionRef }
  )

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (bioRef.current) {
          SplitText.create(bioRef.current, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            aria: "auto",
            onSplit(self) {
              return gsap.from(self.lines, {
                yPercent: 100,
                duration: 0.5,
                stagger: 0.06,
                ease: "monetaEase",
                clearProps: "transform",
                scrollTrigger: {
                  trigger: ".author-contact-card",
                  start: "clamp(top 90%)",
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

  return (
    <section id="contato" ref={sectionRef} className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-20 pt-4 sm:px-6">
      <div className="mb-8 flex flex-col justify-between gap-3 border-b border-border pb-5 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {tx("Próximos passos e contato", "Next steps & contact")}
          </h2>
          <p className="mt-2 max-w-[58ch] text-sm text-muted-foreground">
            {tx(
              "Itens abaixo são planos explícitos (não entram como concluídos). Canais diretos para entrevistas e análise do código.",
              "Items below are explicit plans (not counted as shipped). Direct channels for interviews and code review."
            )}
          </p>
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          {tx("Roadmap & portfólio", "Roadmap & portfolio")}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5">
        <div className="author-contact-card flex flex-col justify-between rounded-xl border border-border bg-card p-6 sm:p-7">
          <div>
            <h3 className="font-heading text-2xl font-semibold text-foreground">
              Apaminondas
            </h3>
            <div className="mt-1 font-mono text-xs text-primary">
              {tx(
                "ADS (UEPB · 2027.2) · João Pessoa",
                "Systems Analysis & Dev (UEPB · 2027.2) · João Pessoa, Brazil"
              )}
            </div>
            <p
              key={locale}
              ref={bioRef}
              className="mt-3 max-w-[44ch] text-sm leading-relaxed text-muted-foreground [text-wrap:initial]"
            >
              {tx(
                "Focado em APIs Java/Spring Boot, modelagem relacional segura e arquitetura fullstack pronta para produção e auditoria.",
                "Focused on Java/Spring Boot APIs, secure relational modeling, and production-ready, auditable fullstack architecture."
              )}
            </p>
          </div>

          <div className="mt-6 space-y-3 border-t border-border pt-5">
            <div className="flex flex-wrap gap-2.5">
              <GitHubCta variant="hero" label={tx("Código no GitHub", "Code on GitHub")} />

              {hasLinkedin && (
                <a
                  href={SITE_LINKS.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-secondary/80 px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
                >
                  LinkedIn
                  <ArrowUpRight size={14} />
                </a>
              )}

              {hasEmail && (
                <a
                  href={`mailto:${SITE_LINKS.contactEmail}`}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-secondary/80 px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
                >
                  <Mail size={14} className="text-primary" />
                  {tx("E-mail", "Email")}
                </a>
              )}

              {hasResume && (
                <a
                  href={SITE_LINKS.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-secondary/80 px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
                >
                  <FileText size={14} className="text-primary" />
                  {tx("Currículo", "Resume")}
                </a>
              )}

              {hasOthers && (
                <a
                  href={SITE_LINKS.otherProjectsUrl}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-secondary/80 px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
                >
                  <Layers size={14} className="text-primary" />
                  {tx("Outros projetos", "Other projects")}
                </a>
              )}
            </div>

            {(!hasLinkedin || !hasEmail || !hasResume || !hasOthers) && (
              <p className="max-w-[46ch] font-mono text-xs text-muted-foreground">
                {tx(
                  "Configure LinkedIn, e-mail, currículo e portfólio em",
                  "Configure LinkedIn, email, resume, and portfolio in"
                )}{" "}
                <code className="text-foreground">src/config/links.ts</code>{" "}
                {tx("ao publicar.", "before publishing.")}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

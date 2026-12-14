import { useState } from "react"
import { ArrowUpRight, CheckCircle2, Clock3, X } from "lucide-react"
import { hasConfiguredUrl, SITE_LINKS } from "@/config/links"
import { useLanguage } from "@/lib/i18n"

export function GitHubIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12c0 4.64 3.01 8.57 7.18 9.96.52.1.71-.23.71-.5v-1.92c-2.92.63-3.54-1.24-3.54-1.24-.48-1.21-1.17-1.53-1.17-1.53-.95-.65.07-.64.07-.64 1.05.07 1.61 1.08 1.61 1.08.94 1.6 2.46 1.14 3.06.87.09-.68.37-1.14.67-1.4-2.33-.26-4.78-1.17-4.78-5.19 0-1.15.41-2.08 1.08-2.82-.11-.27-.47-1.33.1-2.78 0 0 .88-.28 2.89 1.08a10.05 10.05 0 0 1 5.26 0c2.01-1.36 2.89-1.08 2.89-1.08.57 1.45.21 2.51.1 2.78.67.74 1.08 1.67 1.08 2.82 0 4.03-2.46 4.92-4.8 5.18.38.33.72.97.72 1.96v2.9c0 .27.19.6.72.5A10.51 10.51 0 0 0 22.5 12c0-5.8-4.7-10.5-10.5-10.5Z" />
    </svg>
  )
}

interface GitHubCtaProps {
  variant?: "hero" | "secondary" | "navbar" | "footer"
  label?: string
  className?: string
  onPendingClick?: () => void
  onAfterClick?: () => void
}

export function GitHubCta({
  variant = "hero",
  label,
  className = "",
  onPendingClick,
  onAfterClick,
}: GitHubCtaProps) {
  const { tx } = useLanguage()
  const effectiveLabel = label ?? tx("Repositório GitHub", "GitHub Repository")
  const [inlineNotice, setInlineNotice] = useState(false)
  const isReady = hasConfiguredUrl(SITE_LINKS.githubRepoUrl)

  const baseClass =
    variant === "hero"
      ? "inline-flex min-h-11 items-center justify-center gap-2.5 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs transition-[transform,opacity] duration-150 hover:opacity-92 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      : variant === "secondary"
        ? "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-secondary/80 px-4 py-2.5 text-sm font-medium text-foreground transition-[background-color,transform] duration-150 hover:bg-secondary active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        : variant === "navbar"
          ? "inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground shadow-xs transition-[transform,opacity] duration-150 hover:opacity-92 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          : "inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"

  const iconSize = variant === "hero" || variant === "secondary" ? 16 : 14
  const arrowSize = variant === "hero" || variant === "secondary" ? 15 : 13

  if (isReady) {
    return (
      <a
        href={SITE_LINKS.githubRepoUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onAfterClick}
        className={`${baseClass} ${className}`.trim()}
      >
        <GitHubIcon size={iconSize} />
        <span>{effectiveLabel}</span>
        <ArrowUpRight size={arrowSize} />
      </a>
    )
  }

  const handlePending = () => {
    onAfterClick?.()
    if (onPendingClick) {
      onPendingClick()
      return
    }
    setInlineNotice((prev) => !prev)
  }

  const popoverPos =
    variant === "footer"
      ? "bottom-full right-0 mb-2"
      : variant === "navbar"
        ? "top-full right-0 mt-2"
        : "top-full left-0 mt-2"

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={handlePending}
        aria-expanded={onPendingClick ? undefined : inlineNotice}
        className={`${baseClass} ${className}`.trim()}
      >
        <GitHubIcon size={iconSize} />
        <span>{effectiveLabel}</span>
        <ArrowUpRight size={arrowSize} />
      </button>

      {inlineNotice && !onPendingClick && (
        <div
          role="status"
          className={`absolute ${popoverPos} z-50 flex w-72 items-start gap-2 rounded-lg border border-border bg-card px-3 py-2.5 text-left text-xs text-muted-foreground shadow-xl`}
        >
          <Clock3 size={14} className="mt-0.5 shrink-0 text-primary" />
          <span>
            {tx("Repositório em preparação. Defina", "Repository in preparation. Set")}{" "}
            <code className="font-mono text-foreground">githubRepoUrl</code>{" "}
            {tx("em", "in")}{" "}
            <code className="font-mono text-foreground">src/config/links.ts</code>{" "}
            {tx("após publicar.", "after publishing.")}
          </span>
          <button
            type="button"
            onClick={() => setInlineNotice(false)}
            aria-label={tx("Fechar aviso", "Close notice")}
            className="rounded p-0.5 text-muted-foreground hover:text-foreground"
          >
            <X size={13} />
          </button>
        </div>
      )}
    </div>
  )
}

export function PendingDestinationBanner({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const { tx } = useLanguage()
  if (!open) return null

  return (
    <div
      role="status"
      className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/35 bg-card px-4 py-3 text-xs text-muted-foreground"
    >
      <div className="flex items-start gap-2.5 sm:items-center">
        <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-primary sm:mt-0" />
        <span>
          {tx(
            "Código completo em preparação para o GitHub público. Assim que publicar, preencha",
            "Full source code in preparation for public GitHub release. Once published, fill"
          )}{" "}
          <code className="font-mono text-foreground">SITE_LINKS.githubRepoUrl</code>{" "}
          {tx("em", "in")}{" "}
          <code className="font-mono text-foreground">src/config/links.ts</code>.
        </span>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="rounded-md border border-border bg-secondary/80 px-2.5 py-1.5 font-medium text-foreground transition-colors hover:bg-secondary"
      >
        {tx("Fechar", "Close")}
      </button>
    </div>
  )
}

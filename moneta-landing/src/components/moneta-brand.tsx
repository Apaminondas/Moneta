import monetaIcon from "@/assets/moneta-icon-512.png"

export function MonetaBrand({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/80 bg-secondary/80 shadow-xs">
        <img src={monetaIcon} alt="Moneta" className="h-6 w-6 object-contain" />
      </span>
      {!compact && (
        <span className="font-heading text-[16px] font-semibold tracking-tight text-foreground">
          Moneta
        </span>
      )}
    </span>
  )
}


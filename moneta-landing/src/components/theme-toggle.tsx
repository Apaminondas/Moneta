import { useEffect, useState } from "react"
import { Moon, Sun } from "lucide-react"
import { useLanguage } from "@/lib/i18n"

export function ThemeToggle() {
  const { tx } = useLanguage()
  const [dark, setDark] = useState(true)

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"))
  }, [])

  const toggle = () => {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle("dark", next)
    try {
      localStorage.setItem("theme", next ? "dark" : "light")
    } catch {
      /* ignore */
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? tx("Ativar tema claro", "Switch to light theme") : tx("Ativar tema escuro", "Switch to dark theme")}
      title={dark ? tx("Ativar tema claro", "Switch to light theme") : tx("Ativar tema escuro", "Switch to dark theme")}
      className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-secondary/70 text-muted-foreground transition-[background-color,color,transform] duration-150 hover:bg-secondary hover:text-foreground active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {dark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  )
}

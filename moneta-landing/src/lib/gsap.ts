import gsap from "gsap"
import { CustomEase } from "gsap/CustomEase"
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin"
import { Flip } from "gsap/Flip"
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin"
import { MotionPathPlugin } from "gsap/MotionPathPlugin"
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin"
import { ScrollToPlugin } from "gsap/ScrollToPlugin"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import { useGSAP } from "@gsap/react"

if (typeof window !== "undefined") {
  gsap.registerPlugin(
    CustomEase,
    DrawSVGPlugin,
    Flip,
    MorphSVGPlugin,
    MotionPathPlugin,
    ScrambleTextPlugin,
    ScrollToPlugin,
    ScrollTrigger,
    SplitText,
    useGSAP
  )

  CustomEase.create("monetaEase", "0.16, 1, 0.3, 1")
  CustomEase.create("monetaGlide", "0.22, 1, 0.36, 1")

  gsap.defaults({
    duration: 0.55,
    ease: "monetaEase",
  })
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

export function scrollToSection(target: string | number, offsetY = 74): void {
  if (typeof window === "undefined") return

  if (prefersReducedMotion()) {
    if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: "auto" })
    } else {
      const el = document.querySelector(target)
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - offsetY
        window.scrollTo({ top: Math.max(0, y), behavior: "auto" })
      }
    }
    return
  }

  gsap.to(window, {
    duration: 0.78,
    ease: "monetaGlide",
    scrollTo: typeof target === "number" ? { y: target, autoKill: true } : { y: target, offsetY, autoKill: true },
  })
}

export function refreshScrollTriggerAfterFonts(): void {
  if (typeof document === "undefined" || !("fonts" in document)) return
  document.fonts.ready.then(() => {
    ScrollTrigger.refresh()
  })
}

export {
  CustomEase,
  DrawSVGPlugin,
  Flip,
  gsap,
  MorphSVGPlugin,
  MotionPathPlugin,
  ScrambleTextPlugin,
  ScrollToPlugin,
  ScrollTrigger,
  SplitText,
  useGSAP,
}

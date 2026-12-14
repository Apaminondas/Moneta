import { useEffect } from "react"
import { refreshScrollTriggerAfterFonts } from "@/lib/gsap"
import { LanguageProvider } from "@/lib/i18n"
import { Navbar } from "@/components/navbar"
import { HeroSection } from "@/components/hero-section"
import { ProblemSection } from "@/components/problem-section"
import { DecisionsSection } from "@/components/decisions-section"
import { FeatureGrid } from "@/components/feature-grid"
import { AboutSection } from "@/components/about-section"
import { GlitchMarquee } from "@/components/glitch-marquee"
import { ResultsSection } from "@/components/results-section"
import { RoadmapContactSection } from "@/components/roadmap-contact-section"
import { Footer } from "@/components/footer"

export default function App() {
  useEffect(() => {
    refreshScrollTriggerAfterFonts()
  }, [])

  return (
    <LanguageProvider>
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <main>
          <HeroSection />
          <ProblemSection />
          <DecisionsSection />
          <GlitchMarquee />
          <FeatureGrid />
          <AboutSection />
          <ResultsSection />
          <RoadmapContactSection />
        </main>
        <Footer />
      </div>
    </LanguageProvider>
  )
}

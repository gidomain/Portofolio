import { useRef } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/Hero/HeroSection';
import { PresenceLayer } from './components/Hero/PresenceLayer';
import { Marquee } from './components/Marquee';
import { AboutSection } from './components/sections/AboutSection';
import { WorkSection } from './components/sections/WorkSection';
import { PlaybookSection } from './components/sections/PlaybookSection';
import { ServicesSection } from './components/sections/ServicesSection';
import { SkillsSection } from './components/sections/SkillsSection';
import { CareerSection } from './components/sections/CareerSection';
import { InsightsSection } from './components/sections/InsightsSection';
import { ContactSection } from './components/sections/ContactSection';
import { Footer } from './components/sections/Footer';
import { DOMAIN_MARQUEE_WORDS } from './data/site';
import { useMediaFlags } from './hooks/useMediaFlags';
import { usePresence } from './hooks/usePresence';
import { useScrollReveal } from './hooks/useScrollReveal';
import { dict } from './i18n';
import './styles/tokens.css';
import './styles/base.css';
import './styles/hero-presence.css';
import './styles/header.css';
import './styles/sections.css';

export default function App() {
  const { reduced, mobile } = useMediaFlags();
  const contentRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLParagraphElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const scrubRef = useRef(0);

  const presence = usePresence({
    layerRef,
    introRef,
    heroRef,
    scrubRef,
    reduced,
    supported: !mobile,
  });

  // Replaces the AOS CDN: IntersectionObserver + WAAPI, no re-renders.
  useScrollReveal(contentRef, reduced);

  return (
    <>
      <div className="fx-atmosphere" aria-hidden="true" />
      <a className="skip-link" href="#content">
        {dict.ui.skipToContent}
      </a>
      <Header presence={presence} />
      <main id="content" ref={contentRef}>
        <HeroSection
          reduced={reduced}
          heroRef={heroRef}
          introRef={introRef}
          scrubRef={scrubRef}
          presenceTyping={presence.enabled}
        />
        <Marquee />
        <AboutSection />
        <Marquee tone="ink" items={DOMAIN_MARQUEE_WORDS} />
        <WorkSection />
        <PlaybookSection />
        <ServicesSection />
        <SkillsSection />
        <CareerSection />
        <InsightsSection />
        <ContactSection />
      </main>
      <Footer />
      <PresenceLayer layerRef={layerRef} />
    </>
  );
}

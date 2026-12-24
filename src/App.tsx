import { useRef } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/Hero/HeroSection';
import { Marquee } from './components/Marquee';
import { AboutSection } from './components/sections/AboutSection';
import { WorkSection } from './components/sections/WorkSection';
import { ServicesSection } from './components/sections/ServicesSection';
import { SkillsSection } from './components/sections/SkillsSection';
import { CareerSection } from './components/sections/CareerSection';
import { ContactSection } from './components/sections/ContactSection';
import { Footer } from './components/sections/Footer';
import { useMediaFlags } from './hooks/useMediaFlags';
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

  // Replaces the AOS CDN: IntersectionObserver + WAAPI, no re-renders.
  useScrollReveal(contentRef, reduced);

  return (
    <>
      <a className="skip-link" href="#content">
        {dict.ui.skipToContent}
      </a>
      <Header />
      <main id="content" ref={contentRef}>
        <HeroSection reduced={reduced} mobile={mobile} />
        <Marquee />
        <AboutSection />
        <WorkSection />
        <ServicesSection />
        <SkillsSection />
        <CareerSection />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}

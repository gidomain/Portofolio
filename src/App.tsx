import { useRef } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/Hero/HeroSection';
import { AboutSection } from './components/sections/AboutSection';
import { SkillsSection } from './components/sections/SkillsSection';
import { ServicesSection } from './components/sections/ServicesSection';
import { WorkSection } from './components/sections/WorkSection';
import { ContactSection } from './components/sections/ContactSection';
import { Footer } from './components/sections/Footer';
import { useMediaFlags } from './hooks/useMediaFlags';
import { useScrollReveal } from './hooks/useScrollReveal';
import './styles/tokens.css';
import './styles/base.css';
import './styles/hero-presence.css';

export default function App() {
  const { reduced, mobile } = useMediaFlags();
  const contentRef = useRef<HTMLElement>(null);

  // Replaces the AOS CDN: IntersectionObserver + WAAPI, no re-renders.
  useScrollReveal(contentRef, reduced);

  return (
    <>
      <Header />
      <main ref={contentRef}>
        <HeroSection reduced={reduced} mobile={mobile} />
        <AboutSection />
        <SkillsSection />
        <ServicesSection />
        <WorkSection />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}

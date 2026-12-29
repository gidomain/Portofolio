import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/Hero/HeroSection';
import { PresenceLayer } from './components/Hero/PresenceLayer';
import { Marquee } from './components/Marquee';
import { PageCurtain } from './components/PageCurtain';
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
import { dict, type SectionId } from './i18n';
import { parseRoute, type RouteTarget } from './lib/route';
import {
  acquireTransition,
  subscribeTransition,
} from './motion/transitionLock';
import './styles/tokens.css';
import './styles/base.css';
import './styles/hero-presence.css';
import './styles/header.css';
import './styles/sections.css';
import './styles/curtain.css';
import './styles/mobile-nav.css';

const CURTAIN_COVER_MS = 430;
const CURTAIN_EXIT_START_MS = 520;
const CURTAIN_TOTAL_MS = 1000;

interface CurtainState {
  page: SectionId;
  phase: 'enter' | 'exit';
  token: number;
}

function initialRoute(): RouteTarget {
  if (typeof window === 'undefined') {
    return { page: 'hero', alias: null, hash: '' };
  }
  return parseRoute(window.location.hash) ?? { page: 'hero', alias: null, hash: '' };
}

function scrollForRoute(route: RouteTarget): void {
  if (route.page === 'hero' && route.alias) {
    const target = document.getElementById(route.alias);
    if (target) {
      const headerRaw = getComputedStyle(document.documentElement).getPropertyValue(
        '--header-h'
      );
      const headerHeight = Number.parseFloat(headerRaw) || 84;
      const top =
        target.getBoundingClientRect().top + window.scrollY - headerHeight - 18;
      window.scrollTo({ top: Math.max(0, top), left: 0, behavior: 'instant' });
      return;
    }
  }
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}

function StandaloneSection({ page }: { page: SectionId }) {
  switch (page) {
    case 'about':
      return <AboutSection standalone />;
    case 'work':
      return <WorkSection />;
    case 'services':
      return <ServicesSection />;
    case 'skills':
      return <SkillsSection />;
    case 'career':
      return <CareerSection />;
    case 'contact':
      return <ContactSection />;
    default:
      return null;
  }
}

export default function App() {
  const { reduced, mobile } = useMediaFlags();
  const contentRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLParagraphElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const scrubRef = useRef(0);

  const [route, setRoute] = useState<RouteTarget>(initialRoute);
  const [curtain, setCurtain] = useState<CurtainState | null>(null);
  const routeRef = useRef(route);
  routeRef.current = route;
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;
  const pendingRouteRef = useRef<RouteTarget | null>(null);
  const transitionTokenRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  const curtainReleaseRef = useRef<(() => void) | null>(null);

  const clearTimers = useCallback((): void => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  const releaseCurtain = useCallback((): void => {
    const release = curtainReleaseRef.current;
    curtainReleaseRef.current = null;
    release?.();
  }, []);

  const presence = usePresence({
    layerRef,
    introRef,
    heroRef,
    scrubRef,
    reduced,
    supported: !mobile,
    pageKey: route.page,
  });

  // Replaces the AOS CDN: IntersectionObserver + WAAPI, no re-renders.
  useScrollReveal(contentRef, reduced, route.page);

  /* ---------- settle scroll position for the active page ---------- */
  useLayoutEffect(() => {
    const apply = (): void => scrollForRoute(route);
    apply();
    const raf = window.requestAnimationFrame(apply);
    return () => window.cancelAnimationFrame(raf);
  }, [route]);

  /* ---------- hash-driven page routing + curtain transition ---------- */
  useEffect(() => {
    let retryUnsub: (() => void) | null = null;
    const clearRetry = (): void => {
      retryUnsub?.();
      retryUnsub = null;
    };

    const handleLocation = (): void => {
      const next = parseRoute(window.location.hash);
      if (!next) return;
      const current = routeRef.current;
      const pending = pendingRouteRef.current;

      if (
        pending &&
        pending.page === next.page &&
        pending.alias === next.alias
      ) {
        return;
      }
      if (next.page === current.page && next.alias === current.alias) {
        if (pending) {
          clearTimers();
          transitionTokenRef.current += 1;
          pendingRouteRef.current = null;
          setCurtain(null);
          releaseCurtain();
        }
        return;
      }

      // Same page, different in-page alias (e.g. home → #playbook): scroll only.
      if (next.page === current.page) {
        clearTimers();
        transitionTokenRef.current += 1;
        pendingRouteRef.current = null;
        setCurtain(null);
        releaseCurtain();
        setRoute(next);
        return;
      }

      const prefersReduced =
        reducedRef.current ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReduced) {
        clearTimers();
        transitionTokenRef.current += 1;
        pendingRouteRef.current = null;
        setCurtain(null);
        releaseCurtain();
        setRoute(next);
        return;
      }

      const release = acquireTransition('curtain');
      if (!release) {
        if (!retryUnsub) {
          retryUnsub = subscribeTransition((active) => {
            if (active) return;
            clearRetry();
            handleLocation();
          });
        }
        return;
      }

      clearTimers();
      transitionTokenRef.current += 1;
      curtainReleaseRef.current = release;

      const token = transitionTokenRef.current;
      pendingRouteRef.current = next;
      setCurtain({ phase: 'enter', page: next.page, token });

      timersRef.current.push(
        window.setTimeout(() => {
          if (transitionTokenRef.current !== token) return;
          const target = pendingRouteRef.current;
          if (target) setRoute(target);
        }, CURTAIN_COVER_MS),
        window.setTimeout(() => {
          if (transitionTokenRef.current !== token) return;
          setCurtain((value) =>
            value && value.token === token
              ? { ...value, phase: 'exit' }
              : value
          );
        }, CURTAIN_EXIT_START_MS),
        window.setTimeout(() => {
          if (transitionTokenRef.current !== token) return;
          pendingRouteRef.current = null;
          setCurtain(null);
          releaseCurtain();
        }, CURTAIN_TOTAL_MS)
      );
    };

    window.addEventListener('hashchange', handleLocation);
    window.addEventListener('popstate', handleLocation);
    return () => {
      window.removeEventListener('hashchange', handleLocation);
      window.removeEventListener('popstate', handleLocation);
      clearRetry();
      clearTimers();
      transitionTokenRef.current += 1;
      pendingRouteRef.current = null;
      releaseCurtain();
    };
  }, [clearTimers, releaseCurtain]);

  const isHome = route.page === 'hero';

  return (
    <>
      <div className="fx-atmosphere" aria-hidden="true" />
      <a className="skip-link" href="#content">
        {dict.ui.skipToContent}
      </a>
      <Header presence={presence} page={route.page} />
      <main
        id="content"
        ref={contentRef}
        className={isHome ? undefined : 'standalone'}
        data-page={route.page}
      >
        {isHome ? (
          <>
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
          </>
        ) : (
          <StandaloneSection page={route.page} />
        )}
      </main>
      <Footer standalone={!isHome} hash={route.hash} />
      <PresenceLayer layerRef={layerRef} />
      {curtain ? (
        <PageCurtain
          key={curtain.token}
          page={curtain.page}
          phase={curtain.phase}
        />
      ) : null}
    </>
  );
}

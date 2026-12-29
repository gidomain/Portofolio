import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from 'react';
import { createPortal } from 'react-dom';
import type { PresenceState } from '../hooks/usePresence';
import { activeLocale, dict } from '../i18n';
import type { AccentId, SectionId } from '../i18n/types';
import { asset, localePageHref } from '../lib/paths';
import { subscribeScroll } from '../lib/scroll';
import { useTheme } from '../theme';
import { PresenceToggle } from './Hero/PresenceToggle';
import { RADIAL_MIN_TARGET } from './nav/radialLayout';

const COMPACT_QUERY = '(max-width: 900px)';
const ACCENT_STORAGE_KEY = 'anugrah:accent';

const CELESTIAL_IMAGES = {
  themeLight: asset('images/orbit/sun-3d.webp'),
  themeDark: asset('images/orbit/moon-3d.webp'),
  core: asset('images/orbit/core-astrolabe.webp'),
  crew: asset('images/orbit/crew-3d.webp'),
  close: asset('images/orbit/close-3d.webp'),
  spire: asset('images/orbit/spire-3d.webp'),
} as const;

const ACCENTS: ReadonlyArray<{ id: AccentId; image: string }> = [
  { id: 'lime', image: asset('images/orbit/planet-lime.webp') },
  { id: 'signal', image: asset('images/orbit/planet-signal.webp') },
  { id: 'stuttgart', image: asset('images/orbit/planet-stuttgart.webp') },
  { id: 'northvale', image: asset('images/orbit/planet-northvale.webp') },
  { id: 'ember', image: asset('images/orbit/planet-ember.webp') },
  { id: 'tactical', image: asset('images/orbit/planet-tactical.webp') },
  { id: 'champion', image: asset('images/orbit/planet-champion.webp') },
  { id: 'oxblood', image: asset('images/orbit/planet-oxblood.webp') },
  { id: 'aegean', image: asset('images/orbit/planet-aegean.webp') },
  { id: 'deepspace', image: asset('images/orbit/planet-deepspace.webp') },
  { id: 'titanium', image: asset('images/orbit/planet-titanium.webp') },
];

const LEGACY_ACCENT_MAP: Record<string, AccentId> = {
  cyan: 'aegean',
  cobalt: 'signal',
  emerald: 'titanium',
  amber: 'ember',
  crimson: 'champion',
  gold: 'northvale',
  coral: 'tactical',
  indigo: 'deepspace',
  violet: 'oxblood',
  rose: 'stuttgart',
};

const THEME_BG_INK: Record<'dark' | 'light', Record<AccentId, string>> = {
  dark: {
    lime: '#121312',
    signal: '#101012',
    stuttgart: '#040404',
    northvale: '#111726',
    ember: '#081526',
    tactical: '#121726',
    champion: '#0c0f24',
    oxblood: '#021824',
    aegean: '#071629',
    deepspace: '#011526',
    titanium: '#0c1014',
  },
  light: {
    lime: '#f5f7f2',
    signal: '#f5f4ef',
    stuttgart: '#f5f2ea',
    northvale: '#f4f1ea',
    ember: '#f7eedd',
    tactical: '#f1f3f6',
    champion: '#f7f8fb',
    oxblood: '#f0edde',
    aegean: '#efe8de',
    deepspace: '#e8eef3',
    titanium: '#f3f6f8',
  },
};

type AccentTone = AccentId;

interface HeaderProps {
  presence: PresenceState;
  page: SectionId;
}

function matches(query: string): boolean {
  return typeof window !== 'undefined' && window.matchMedia(query).matches;
}

function resolveAccentTone(value: string | null): AccentTone {
  if (!value) return 'lime';
  const mapped = LEGACY_ACCENT_MAP[value] ?? value;
  return ACCENTS.some((item) => item.id === mapped)
    ? (mapped as AccentTone)
    : 'lime';
}

function formatBogorClock(): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '';
  }
}

function ThemeGlyph({ theme }: { theme: 'dark' | 'light' }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {theme === 'dark' ? (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2.2M12 19.8V22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2 12h2.2M19.8 12H22M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
        </>
      ) : (
        <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z" />
      )}
    </svg>
  );
}

const ORBIT_ROOT_STYLE = {
  '--orbit-min-target': `${RADIAL_MIN_TARGET}px`,
} as CSSProperties;

const DIAL_TICKS = Array.from({ length: 72 }, (_, index) => index);
const ZODIAC_MARKS = Array.from({ length: 12 }, (_, index) => index);
const INNER_RAYS = Array.from({ length: 24 }, (_, index) => index);
const CARDINAL_ANGLES = [0, 90, 180, 270] as const;
const STAR_GLYPHS = [
  { x: 162, y: 38, s: 1 },
  { x: 168, y: 160, s: 0.9 },
  { x: 34, y: 162, s: 1 },
  { x: 38, y: 36, s: 0.85 },
  { x: 146, y: 66, s: 0.65 },
  { x: 54, y: 136, s: 0.65 },
] as const;

function OrbitDial() {
  return (
    <svg
      className="orbit-dial"
      viewBox="0 0 200 200"
      aria-hidden="true"
      focusable="false"
    >
      <g>
        <circle
          className="orbit-dial__ring orbit-dial__ring--outer"
          cx="100"
          cy="100"
          r="98"
          vectorEffect="non-scaling-stroke"
        />
        <circle
          className="orbit-dial__ring orbit-dial__ring--bezel"
          cx="100"
          cy="100"
          r="93.5"
          vectorEffect="non-scaling-stroke"
        />
        <circle
          className="orbit-dial__ring orbit-dial__ring--dashed"
          cx="100"
          cy="100"
          r="84"
          vectorEffect="non-scaling-stroke"
        />
        <circle
          className="orbit-dial__ring orbit-dial__ring--mid"
          cx="100"
          cy="100"
          r="66"
          vectorEffect="non-scaling-stroke"
        />
        <circle
          className="orbit-dial__ring orbit-dial__ring--inner"
          cx="100"
          cy="100"
          r="41"
          vectorEffect="non-scaling-stroke"
        />
        <circle
          className="orbit-dial__ring orbit-dial__ring--bezel"
          cx="100"
          cy="100"
          r="34"
          vectorEffect="non-scaling-stroke"
        />

        {INNER_RAYS.map((ray) => (
          <line
            key={ray}
            className="orbit-dial__ray"
            x1="100"
            y1="34"
            x2="100"
            y2="41"
            transform={`rotate(${ray * 15} 100 100)`}
            vectorEffect="non-scaling-stroke"
          />
        ))}

        {DIAL_TICKS.map((tick) => (
          <line
            key={tick}
            className={
              tick % 6 === 0
                ? 'orbit-dial__tick is-major'
                : 'orbit-dial__tick'
            }
            x1="100"
            y1="2"
            x2="100"
            y2={tick % 6 === 0 ? 11 : 6.5}
            transform={`rotate(${tick * 5} 100 100)`}
            vectorEffect="non-scaling-stroke"
          />
        ))}

        {ZODIAC_MARKS.map((mark) => (
          <polygon
            key={mark}
            className="orbit-dial__diamond"
            points="100,11.5 101.6,13.5 100,15.5 98.4,13.5"
            transform={`rotate(${mark * 30 + 15} 100 100)`}
          />
        ))}

        {CARDINAL_ANGLES.map((deg) => (
          <g key={deg} transform={`rotate(${deg} 100 100)`}>
            <line
              className="orbit-dial__axis"
              x1="100"
              y1="41"
              x2="100"
              y2="93.5"
              vectorEffect="non-scaling-stroke"
            />
            <polygon
              className="orbit-dial__spire"
              points="100,42 102.3,58 100,64 97.7,58"
            />
          </g>
        ))}

        {STAR_GLYPHS.map((st, idx) => (
          <path
            key={idx}
            className="orbit-dial__star"
            d="M0,-3.6 L0.9,-0.9 L3.6,0 L0.9,0.9 L0,3.6 L-0.9,0.9 L-3.6,0 L-0.9,-0.9 Z"
            transform={`translate(${st.x} ${st.y}) scale(${st.s})`}
          />
        ))}
      </g>
    </svg>
  );
}

export function Header({ presence, page }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [compact, setCompact] = useState(() => matches(COMPACT_QUERY));
  const [active, setActive] = useState<SectionId>(page);
  const [clock, setClock] = useState(() => formatBogorClock());
  const [hash, setHash] = useState(() =>
    typeof window !== 'undefined' ? window.location.hash : ''
  );
  const [accent, setAccent] = useState<AccentTone>(() => {
    if (typeof document !== 'undefined') {
      const fromDom = document.documentElement.dataset.accent;
      if (fromDom) return resolveAccentTone(fromDom);
    }
    try {
      return resolveAccentTone(localStorage.getItem(ACCENT_STORAGE_KEY));
    } catch {
      /* storage unavailable */
    }
    return 'lime';
  });

  const headerRef = useRef<HTMLElement>(null);
  const capsuleRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const orbitRootRef = useRef<HTMLDivElement>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileNavRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef(new Map<SectionId, HTMLAnchorElement>());
  const openRef = useRef(open);
  openRef.current = open;

  const themeLabel =
    theme === 'dark' ? dict.ui.themeToggle.toLight : dict.ui.themeToggle.toDark;
  const pageSuffix = hash || '';

  const handleHomeClick = (event: MouseEvent<HTMLAnchorElement>): void => {
    setOpen(false);
    if (page !== 'hero') return;
    const currentHash = window.location.hash;
    if (currentHash === '' || currentHash === '#' || currentHash === '#hero') {
      event.preventDefault();
      const prefersReduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: prefersReduced ? 'auto' : 'smooth',
      });
    }
  };

  /* ---------- Bogor WIB live clock (updates every 30s) ---------- */
  useEffect(() => {
    const tickClock = (): void => setClock(formatBogorClock());
    tickClock();
    const id = window.setInterval(tickClock, 30_000);
    return () => window.clearInterval(id);
  }, []);

  /* ---------- compact media flag ---------- */
  useEffect(() => {
    const query = window.matchMedia(COMPACT_QUERY);
    const onChange = (): void => setCompact(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  /* ---------- preserve location.hash across language switch ---------- */
  useEffect(() => {
    const onHash = (): void => setHash(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  /* ---------- scrolled compact capsule (shared scroll listener) ---------- */
  useEffect(() => {
    let scrolled = window.scrollY > 18;
    headerRef.current?.classList.toggle('is-compact', scrolled);
    const unsubscribe = subscribeScroll(() => {
      const next = window.scrollY > 18;
      if (next === scrolled) return;
      scrolled = next;
      headerRef.current?.classList.toggle('is-compact', next);
    });
    return unsubscribe;
  }, []);

  /* ---------- active section indicator ---------- */
  useEffect(() => {
    if (page !== 'hero') {
      setActive(page);
      return;
    }
    setActive('hero');
    if (typeof IntersectionObserver === 'undefined') return;
    const ratios = new Map<SectionId, number>();
    const sections = dict.nav
      .map((link) => document.getElementById(link.id))
      .filter((el): el is HTMLElement => el !== null);
    if (!sections.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(
            entry.target.id as SectionId,
            entry.isIntersecting ? entry.intersectionRatio : 0
          );
        }
        let best: SectionId | null = null;
        let bestRatio = 0;
        for (const link of dict.nav) {
          const ratio = ratios.get(link.id) ?? 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            best = link.id;
          }
        }
        if (best) setActive(best);
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [page]);

  /* ---------- active pill position (transform only, no per-frame state) ---------- */
  useEffect(() => {
    const nav = navRef.current;
    if (!nav || compact) return;
    const link = linkRefs.current.get(active);
    if (!link) return;
    const update = (): void => {
      nav.style.setProperty('--pill-x', `${link.offsetLeft}px`);
      nav.style.setProperty('--pill-w', `${link.offsetWidth}px`);
    };
    update();
    window.addEventListener('resize', update);
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(update)
        : null;
    observer?.observe(nav);
    return () => {
      window.removeEventListener('resize', update);
      observer?.disconnect();
    };
  }, [active, compact]);

  /* ---------- 3D tilt + specular sheen (rAF + CSS variables, no React state) ---------- */
  // shortcut: tilt & sheen are hover/pointer-fine only; revisit if touch parallax is requested.
  useEffect(() => {
    const el = capsuleRef.current;
    if (!el) return;
    if (!matches('(hover: hover) and (pointer: fine)')) return;
    if (matches('(prefers-reduced-motion: reduce)')) return;

    let raf = 0;
    let rect: DOMRect | null = null;
    let nextX = 0;
    let nextY = 0;
    let nextSheen = 50;

    const apply = (): void => {
      raf = 0;
      el.style.setProperty('--tilt-x', `${nextY.toFixed(2)}deg`);
      el.style.setProperty('--tilt-y', `${nextX.toFixed(2)}deg`);
      el.style.setProperty('--sheen-x', `${nextSheen.toFixed(1)}%`);
    };
    const schedule = (): void => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onEnter = (): void => {
      rect = el.getBoundingClientRect();
      el.classList.add('is-hovered');
    };
    const onMove = (event: PointerEvent): void => {
      if (openRef.current) return;
      if (!rect) rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const rx = (event.clientX - rect.left) / rect.width;
      const ry = (event.clientY - rect.top) / rect.height;
      nextX = Math.max(-3.2, Math.min(3.2, (rx - 0.5) * 6.4));
      nextY = Math.max(-3.2, Math.min(3.2, -(ry - 0.5) * 6.4));
      nextSheen = Math.max(5, Math.min(95, rx * 100));
      schedule();
    };
    const onLeave = (): void => {
      rect = null;
      nextX = 0;
      nextY = 0;
      nextSheen = 50;
      el.classList.remove('is-hovered');
      schedule();
    };
    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      if (raf) cancelAnimationFrame(raf);
      el.classList.remove('is-hovered');
      el.style.removeProperty('--tilt-x');
      el.style.removeProperty('--tilt-y');
      el.style.removeProperty('--sheen-x');
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const el = capsuleRef.current;
    el?.style.setProperty('--tilt-x', '0deg');
    el?.style.setProperty('--tilt-y', '0deg');
  }, [open]);

  /* ---------- accent preset persistence + dynamic theme-color sync ---------- */
  useEffect(() => {
    document.documentElement.dataset.accent = accent;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', THEME_BG_INK[theme][accent]);
    }
    try {
      localStorage.setItem(ACCENT_STORAGE_KEY, accent);
    } catch {
      /* storage unavailable */
    }
  }, [accent, theme]);

  const close = useCallback((): void => {
    setOpen(false);
    requestAnimationFrame(() => {
      triggerRef.current?.focus({ preventScroll: true });
    });
  }, []);

  const closeMobile = useCallback((): void => {
    setMobileOpen(false);
    requestAnimationFrame(() => {
      mobileTriggerRef.current?.focus({ preventScroll: true });
    });
  }, []);

  useEffect(() => {
    if (!compact && mobileOpen) setMobileOpen(false);
  }, [compact, mobileOpen]);

  /* ---------- lightweight pointer parallax inside open radial orbit ---------- */
  useEffect(() => {
    if (!open) return;
    const root = orbitRootRef.current;
    if (!root) return;
    if (!matches('(hover: hover) and (pointer: fine)')) return;
    if (matches('(prefers-reduced-motion: reduce)')) return;

    let raf = 0;
    let lastT = 0;
    let nx = 0;
    let ny = 0;
    let cx = 0;
    let cy = 0;

    const tick = (now: number): void => {
      raf = 0;
      const dt = lastT
        ? Math.min(Math.max((now - lastT) / 1000, 0.001), 0.05)
        : 1 / 60;
      lastT = now;
      const alpha = 1 - Math.exp(-10.5 * dt);
      cx += (nx - cx) * alpha;
      cy += (ny - cy) * alpha;
      root.style.setProperty('--orb-px', cx.toFixed(3));
      root.style.setProperty('--orb-py', cy.toFixed(3));
      if (Math.abs(nx - cx) > 0.002 || Math.abs(ny - cy) > 0.002) {
        raf = requestAnimationFrame(tick);
      } else {
        lastT = 0;
      }
    };

    const schedule = (): void => {
      if (!raf) {
        lastT = 0;
        raf = requestAnimationFrame(tick);
      }
    };

    const onMove = (event: PointerEvent): void => {
      const w = Math.max(window.innerWidth, 1);
      const h = Math.max(window.innerHeight, 1);
      nx = Math.max(-1, Math.min(1, (event.clientX / w - 0.5) * 2));
      ny = Math.max(-1, Math.min(1, (event.clientY / h - 0.5) * 2));
      schedule();
    };

    const onLeave = (): void => {
      nx = 0;
      ny = 0;
      schedule();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      if (raf) cancelAnimationFrame(raf);
      root.style.removeProperty('--orb-px');
      root.style.removeProperty('--orb-py');
    };
  }, [open]);

  /* ---------- dialog a11y: focus trap, inert, scroll lock, Escape ---------- */
  useEffect(() => {
    if (!open) return;
    const focusables = (): HTMLElement[] => {
      const dialog = orbRef.current;
      return dialog
        ? Array.from(
            dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
          )
        : [];
    };
    const focusRaf = requestAnimationFrame(() => {
      focusables()[0]?.focus({ preventScroll: true });
    });
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0]!;
      const last = items[items.length - 1]!;
      const current = document.activeElement;
      const dialog = orbRef.current;
      if (event.shiftKey) {
        if (current === first || !dialog?.contains(current)) {
          event.preventDefault();
          last.focus();
        }
      } else if (current === last || !dialog?.contains(current)) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    const main = document.querySelector('main');
    const footer = document.querySelector('footer');
    main?.setAttribute('inert', '');
    footer?.setAttribute('inert', '');
    const rootOverflow = document.documentElement.style.overflow;
    const bodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    return () => {
      cancelAnimationFrame(focusRaf);
      document.removeEventListener('keydown', onKeyDown);
      main?.removeAttribute('inert');
      footer?.removeAttribute('inert');
      document.documentElement.style.overflow = rootOverflow;
      document.body.style.overflow = bodyOverflow;
    };
  }, [open, close]);

  /* ---------- mobile menu dialog a11y: focus trap, inert, scroll lock, Escape ---------- */
  useEffect(() => {
    if (!mobileOpen) return;
    const dialog = mobileNavRef.current;
    const focusables = (): HTMLElement[] =>
      dialog
        ? Array.from(
            dialog.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled])'
            )
          )
        : [];
    const focusRaf = requestAnimationFrame(() => {
      focusables()[0]?.focus({ preventScroll: true });
    });
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMobile();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0]!;
      const last = items[items.length - 1]!;
      const current = document.activeElement;
      if (event.shiftKey) {
        if (current === first || !dialog?.contains(current)) {
          event.preventDefault();
          last.focus();
        }
      } else if (current === last || !dialog?.contains(current)) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    const main = document.querySelector('main');
    const footer = document.querySelector('footer');
    main?.setAttribute('inert', '');
    footer?.setAttribute('inert', '');
    const rootOverflow = document.documentElement.style.overflow;
    const bodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    return () => {
      cancelAnimationFrame(focusRaf);
      document.removeEventListener('keydown', onKeyDown);
      main?.removeAttribute('inert');
      footer?.removeAttribute('inert');
      document.documentElement.style.overflow = rootOverflow;
      document.body.style.overflow = bodyOverflow;
    };
  }, [mobileOpen, closeMobile]);

  return (
    <>
      <header className="site-header" ref={headerRef}>
        <div className="nav-capsule" ref={capsuleRef}>
          <div className="nav-capsule__surface">
            <a
              href="#hero"
              className="brand"
              onClick={handleHomeClick}
              aria-label={`${dict.hero.brand} — ${dict.nav[0]?.label ?? ''}`}
            >
              <span className="brand__mark" aria-hidden="true">
                <i />
                <i />
              </span>
              <span className="brand__word">
                {dict.hero.brand}
                <span className="brand__dot" aria-hidden="true">
                  .
                </span>
              </span>
              <span className="brand__tag">{dict.ui.brandTag}</span>
            </a>

            <nav
              id="site-nav"
              className="nav-links"
              aria-label={dict.ui.mainNavLabel}
              ref={navRef}
            >
              <span className="nav-links__pill" aria-hidden="true" />
              {dict.nav.map((link, index) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  ref={(el) => {
                    if (el) linkRefs.current.set(link.id, el);
                    else linkRefs.current.delete(link.id);
                  }}
                  className={`nav-link${active === link.id ? ' is-active' : ''}`}
                  aria-current={active === link.id ? 'location' : undefined}
                  onClick={(event) => {
                    if (link.id === 'hero') handleHomeClick(event);
                    else setOpen(false);
                  }}
                >
                  <span className="nav-link__num" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="nav-link__roll">
                    <span>{link.label}</span>
                    <span aria-hidden="true">{link.label}</span>
                  </span>
                </a>
              ))}
            </nav>

            <div className="nav-controls">
              {clock ? (
                <p className="nav-clock" aria-hidden="true">
                  <span>{dict.ui.clockCity}</span> {clock}
                </p>
              ) : null}

              {!presence.disabled ? (
                <PresenceToggle
                  label={presence.label}
                  pressed={presence.pressed}
                  disabled={presence.disabled}
                  onToggle={presence.toggle}
                />
              ) : null}

              <div
                className="nav-lang"
                role="group"
                aria-label={dict.ui.languageSwitch.ariaLabel}
              >
                {(['id', 'en'] as const).map((locale) => (
                  <a
                    key={locale}
                    href={`${localePageHref(locale)}${pageSuffix}`}
                    hrefLang={locale}
                    lang={locale}
                    className={`nav-lang__opt${
                      activeLocale === locale ? ' is-active' : ''
                    }`}
                    aria-current={activeLocale === locale ? 'page' : undefined}
                    aria-label={locale === 'id' ? 'Bahasa Indonesia' : 'English'}
                  >
                    {locale.toUpperCase()}
                  </a>
                ))}
              </div>

              <button
                type="button"
                className="nav-control nav-theme"
                aria-label={themeLabel}
                aria-pressed={theme === 'light'}
                onClick={(event) => toggleTheme(event.currentTarget)}
              >
                <ThemeGlyph theme={theme} />
              </button>

              <button
                ref={mobileTriggerRef}
                type="button"
                className={`nav-control mobile-nav-trigger${mobileOpen ? ' is-open' : ''}`}
                aria-label={
                  mobileOpen
                    ? dict.ui.mobileMenu.close
                    : dict.ui.mobileMenu.open
                }
                aria-expanded={mobileOpen}
                aria-controls="mobile-nav"
                onClick={() => {
                  const next = !mobileOpen;
                  if (next) setOpen(false);
                  setMobileOpen(next);
                }}
              >
                <span className="mobile-nav-trigger__bars" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              </button>

              <button
                ref={triggerRef}
                type="button"
                className={`nav-control nav-orb-trigger${open ? ' is-open' : ''}`}
                aria-label={open ? dict.ui.orb.close : dict.ui.orb.open}
                aria-expanded={open}
                aria-controls="nav-orb"
                onClick={() => {
                  const next = !open;
                  if (next) setMobileOpen(false);
                  setOpen(next);
                }}
              >
                <span className="nav-orb-trigger__glyph" aria-hidden="true">
                  <svg
                    className="nav-orb-trigger__orbit"
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <ellipse
                      className="nav-orb-trigger__ring"
                      cx="12"
                      cy="12"
                      rx="9.5"
                      ry="4.2"
                      transform="rotate(-28 12 12)"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    />
                    <circle
                      className="nav-orb-trigger__core"
                      cx="12"
                      cy="12"
                      r="4.2"
                    />
                    <circle
                      className="nav-orb-trigger__moon"
                      cx="18.8"
                      cy="8.4"
                      r="1.7"
                      fill="currentColor"
                    />
                  </svg>
                  <span className="nav-orb-trigger__close">
                    <i />
                    <i />
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {open ? createPortal((
        <div
          id="nav-orb"
          className="nav-orb is-open"
          role="dialog"
          aria-modal="true"
          aria-label={dict.ui.orb.label}
          ref={orbRef}
        >
          <div
            className="nav-orb__backdrop"
            aria-hidden="true"
            onClick={close}
          />
          <div
            ref={orbitRootRef}
            className="radial-orbit-root"
            role="group"
            aria-label={dict.ui.orb.controls}
            style={ORBIT_ROOT_STYLE}
          >
            <span className="orbit-sat" aria-hidden="true" />
            <img className="orbit-spires orbit-spires--v" src={CELESTIAL_IMAGES.spire} alt="" aria-hidden="true" draggable={false} />
            <img className="orbit-spires orbit-spires--h" src={CELESTIAL_IMAGES.spire} alt="" aria-hidden="true" draggable={false} />
            <OrbitDial />
            <div className="orbit-ring orbit-ring--control" aria-hidden="true" />
            <div className="orbit-ring orbit-ring--spectrum" aria-hidden="true" />
            <div className="orbit-ring orbit-ring--planet" aria-hidden="true" />
            <div className="orbit-ring orbit-ring--core" aria-hidden="true" />

            <button
              type="button"
              className="orbit-core"
              aria-label={`${dict.ui.orb.core} — ${dict.ui.orb.close}`}
              title={dict.ui.orb.close}
              onClick={close}
            >
              <span className="orbit-core__halo" aria-hidden="true" />
              <img
                className="orbit-core__img"
                src={CELESTIAL_IMAGES.core}
                alt=""
                draggable={false}
              />
              <span className="orbit-core__label" aria-hidden="true">
                ORBIT
              </span>
            </button>

            <button
              type="button"
              className="orbit-node orbit-node--control"
              data-orbit-role="theme"
              aria-label={themeLabel}
              title={themeLabel}
              onClick={(event) => {
                const rect = event.currentTarget.getBoundingClientRect();
                const origin = {
                  x: rect.left + rect.width / 2,
                  y: rect.top + rect.height / 2,
                };
                close();
                // Let Orbit unmount/commit before starting the View Transition
                // so old and new snapshots never disagree on dialog presence.
                requestAnimationFrame(() => toggleTheme(origin));
              }}
            >
              <span className="orbit-node__orb">
                <img
                  className="orbit-node__img"
                  src={
                    theme === 'light'
                      ? CELESTIAL_IMAGES.themeLight
                      : CELESTIAL_IMAGES.themeDark
                  }
                  alt=""
                  draggable={false}
                />
              </span>
              <span className="orbit-node__label">
                {theme === 'light' ? dict.ui.orb.lightMode : dict.ui.orb.darkMode}
              </span>
            </button>

            <button
              type="button"
              className="orbit-node orbit-node--control"
              data-orbit-role="crew"
              aria-label={`${dict.ui.orb.crew}: ${
                presence.enabled ? dict.ui.orb.crewOn : dict.ui.orb.crewOff
              }`}
              title={
                presence.enabled
                  ? dict.presence.hideTitle
                  : dict.presence.showTitle
              }
              aria-pressed={presence.enabled}
              onClick={() => presence.toggle()}
            >
              <span className="orbit-node__orb">
                <img
                  className="orbit-node__img"
                  src={CELESTIAL_IMAGES.crew}
                  alt=""
                  draggable={false}
                />
              </span>
              <span className="orbit-node__label">
                {dict.ui.orb.crew}{' '}
                {presence.enabled ? dict.ui.orb.crewOn : dict.ui.orb.crewOff}
              </span>
            </button>

            <button
              type="button"
              className="orbit-node orbit-node--control"
              data-orbit-role="close"
              aria-label={dict.ui.orb.close}
              title={dict.ui.orb.close}
              onClick={close}
            >
              <span className="orbit-node__orb">
                <img
                  className="orbit-node__img"
                  src={CELESTIAL_IMAGES.close}
                  alt=""
                  draggable={false}
                />
              </span>
              <span className="orbit-node__label">{dict.ui.orb.closeShort}</span>
            </button>

            {ACCENTS.map((tone) => {
              const toneLabel = dict.ui.orb.accents[tone.id];
              return (
                <button
                  key={tone.id}
                  type="button"
                  className="orbit-node orbit-node--planet"
                  data-accent-swatch={tone.id}
                  aria-label={`${dict.ui.orb.accent}: ${toneLabel}`}
                  title={`${dict.ui.orb.accent}: ${toneLabel}`}
                  aria-pressed={accent === tone.id}
                  onClick={() => setAccent(tone.id)}
                >
                  <span className="orbit-node__orb">
                    <img
                      className="orbit-node__img"
                      src={tone.image}
                      alt=""
                      draggable={false}
                    />
                  </span>
                  <span className="orbit-node__label">{toneLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      ), document.body) : null}

      {mobileOpen ? createPortal((
        <div
          id="mobile-nav"
          className="mobile-nav is-open"
          role="dialog"
          aria-modal="true"
          aria-label={dict.ui.mobileMenu.label}
          ref={mobileNavRef}
        >
          <div
            className="mobile-nav__backdrop"
            aria-hidden="true"
            onClick={closeMobile}
          />
          <div
            className="mobile-nav__panel"
            onClick={(event) => {
              if (event.target === event.currentTarget) closeMobile();
            }}
          >
            <header className="mobile-nav__head">
              <div className="mobile-nav__heading">
                <span className="mobile-nav__eyebrow" aria-hidden="true">
                  {dict.hero.brand}.
                </span>
                <span className="mobile-nav__title">
                  {dict.ui.mobileMenu.label}
                </span>
              </div>
              <button
                type="button"
                className="mobile-nav__close"
                aria-label={dict.ui.mobileMenu.close}
                onClick={closeMobile}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </header>

            <nav
              className="mobile-nav__list"
              aria-label={dict.ui.mainNavLabel}
            >
              {dict.nav.map((link, index) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  className={`mobile-nav__link${
                    active === link.id ? ' is-active' : ''
                  }`}
                  aria-current={active === link.id ? 'location' : undefined}
                  onClick={(event) => {
                    closeMobile();
                    if (link.id === 'hero') handleHomeClick(event);
                  }}
                >
                  <span className="mobile-nav__num" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="mobile-nav__label">{link.label}</span>
                  <span className="mobile-nav__arrow" aria-hidden="true">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      focusable="false"
                    >
                      <path d="M7 17 17 7M9 7h8v8" />
                    </svg>
                  </span>
                </a>
              ))}
            </nav>

            <div className="mobile-nav__foot">
              <div
                className="mobile-nav__lang"
                role="group"
                aria-label={dict.ui.languageSwitch.ariaLabel}
              >
                {(['id', 'en'] as const).map((locale) => (
                  <a
                    key={locale}
                    href={`${localePageHref(locale)}${pageSuffix}`}
                    hrefLang={locale}
                    lang={locale}
                    className={`mobile-nav__lang-opt${
                      activeLocale === locale ? ' is-active' : ''
                    }`}
                    aria-current={
                      activeLocale === locale ? 'page' : undefined
                    }
                    aria-label={
                      locale === 'id' ? 'Bahasa Indonesia' : 'English'
                    }
                    onClick={closeMobile}
                  >
                    {locale.toUpperCase()}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      ), document.body) : null}
    </>
  );
}

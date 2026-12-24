import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import type { PresenceState } from '../hooks/usePresence';
import { activeLocale, dict } from '../i18n';
import type { Locale, SectionId } from '../i18n/types';
import { localePageHref } from '../lib/paths';
import { subscribeScroll } from '../lib/scroll';
import { useTheme } from '../theme';
import { PresenceToggle } from './Hero/PresenceToggle';
import {
  computeRadialLayout,
  type LayoutNodeInput,
  type PlacedNode,
  type RadialLayoutResult,
} from './nav/radialLayout';

const COMPACT_QUERY = '(max-width: 900px)';
const NAV_NODE_WIDTH_DESKTOP = 112;
const NAV_NODE_WIDTH_COMPACT = 86;
const NODE_SIZE = 44;
const ORB_IDS = {
  theme: 'orb-theme',
  langId: 'orb-lang-id',
  langEn: 'orb-lang-en',
} as const;

interface HeaderProps {
  presence: PresenceState;
}

function matches(query: string): boolean {
  return typeof window !== 'undefined' && window.matchMedia(query).matches;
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

export function Header({ presence }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(() => matches(COMPACT_QUERY));
  const [active, setActive] = useState<SectionId>('hero');
  const [clock, setClock] = useState(() => formatBogorClock());
  const [hash, setHash] = useState(() =>
    typeof window !== 'undefined' ? window.location.hash : ''
  );
  const [layout, setLayout] = useState<RadialLayoutResult | null>(null);

  const headerRef = useRef<HTMLElement>(null);
  const capsuleRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef(new Map<SectionId, HTMLAnchorElement>());
  const openRef = useRef(open);
  openRef.current = open;

  const themeLabel =
    theme === 'dark' ? dict.ui.themeToggle.toLight : dict.ui.themeToggle.toDark;
  const pageSuffix = hash || '';

  const orbSpecs = useMemo<LayoutNodeInput[]>(() => {
    const navWidth = compact ? NAV_NODE_WIDTH_COMPACT : NAV_NODE_WIDTH_DESKTOP;
    const specs: LayoutNodeInput[] = dict.nav.map((link) => ({
      id: `nav-${link.id}`,
      width: navWidth,
      height: NODE_SIZE,
    }));
    if (compact) {
      specs.push(
        { id: ORB_IDS.theme, width: NODE_SIZE, height: NODE_SIZE },
        { id: ORB_IDS.langId, width: NODE_SIZE, height: NODE_SIZE },
        { id: ORB_IDS.langEn, width: NODE_SIZE, height: NODE_SIZE }
      );
    }
    return specs;
  }, [compact]);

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
  }, []);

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

  /* ---------- radial layout while open ---------- */
  useEffect(() => {
    if (!open) {
      setLayout(null);
      return;
    }
    const compute = (): void => {
      const trigger = triggerRef.current?.getBoundingClientRect();
      if (!trigger) return;
      setLayout(
        computeRadialLayout({
          viewportWidth: window.innerWidth,
          viewportHeight: window.innerHeight,
          trigger: {
            left: trigger.left,
            top: trigger.top,
            width: trigger.width,
            height: trigger.height,
          },
          nodes: orbSpecs,
        })
      );
    };
    compute();
    window.addEventListener('resize', compute);
    return () => window.removeEventListener('resize', compute);
  }, [open, orbSpecs]);

  const close = useCallback((): void => {
    setOpen(false);
    requestAnimationFrame(() => {
      triggerRef.current?.focus({ preventScroll: true });
    });
  }, []);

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

  const nodeStyle = (node: PlacedNode, index: number): CSSProperties =>
    ({
      '--orb-x': `${node.left}px`,
      '--orb-y': `${node.top}px`,
      '--orb-i': index,
      width: `${node.width}px`,
      height: `${node.height}px`,
    }) as CSSProperties;

  const renderNode = (node: PlacedNode, index: number) => {
    const style = nodeStyle(node, index);
    if (node.id.startsWith('nav-')) {
      const id = node.id.slice(4) as SectionId;
      const linkIndex = dict.nav.findIndex((item) => item.id === id);
      const link = dict.nav[linkIndex];
      if (!link) return null;
      return (
        <a
          key={node.id}
          href={`#${link.id}`}
          className={`nav-orb__node nav-orb__node--link${
            active === link.id ? ' is-active' : ''
          }`}
          style={style}
          aria-current={active === link.id ? 'location' : undefined}
          onClick={close}
        >
          <span className="nav-orb__num" aria-hidden="true">
            {String(linkIndex + 1).padStart(2, '0')}
          </span>
          <span>{link.label}</span>
        </a>
      );
    }
    if (node.id === ORB_IDS.theme) {
      return (
        <button
          key={node.id}
          type="button"
          className="nav-orb__node nav-orb__node--control"
          style={style}
          aria-label={themeLabel}
          aria-pressed={theme === 'light'}
          onClick={(event) => {
            const origin = event.currentTarget;
            close();
            toggleTheme(origin);
          }}
        >
          <ThemeGlyph theme={theme} />
        </button>
      );
    }
    if (node.id === ORB_IDS.langId || node.id === ORB_IDS.langEn) {
      const locale: Locale = node.id === ORB_IDS.langEn ? 'en' : 'id';
      return (
        <a
          key={node.id}
          href={`${localePageHref(locale)}${pageSuffix}`}
          hrefLang={locale}
          lang={locale}
          className={`nav-orb__node nav-orb__node--lang${
            activeLocale === locale ? ' is-active' : ''
          }`}
          style={style}
          aria-current={activeLocale === locale ? 'page' : undefined}
          aria-label={
            locale === activeLocale
              ? dict.ui.languageSwitch.ariaLabel
              : locale === 'en'
                ? 'English'
                : 'Bahasa Indonesia'
          }
          onClick={close}
        >
          {locale.toUpperCase()}
        </a>
      );
    }
    return null;
  };

  return (
    <>
      <header className="site-header" ref={headerRef}>
        <div className="nav-capsule" ref={capsuleRef}>
          <div className="nav-capsule__surface">
            <a
              href="#hero"
              className="brand"
              onClick={() => setOpen(false)}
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
                  onClick={() => setOpen(false)}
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
                ref={triggerRef}
                type="button"
                className={`nav-control nav-orb-trigger${open ? ' is-open' : ''}`}
                aria-label={open ? dict.ui.orb.close : dict.ui.orb.open}
                aria-expanded={open}
                aria-controls="nav-orb"
                onClick={() => setOpen((value) => !value)}
              >
                <span className="nav-orb-trigger__bars" aria-hidden="true">
                  <i />
                  <i />
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {open && layout ? (
        <div
          id="nav-orb"
          className="nav-orb"
          role="dialog"
          aria-modal="true"
          aria-label={dict.ui.orb.label}
          ref={orbRef}
          data-mode={layout.mode}
        >
          <div
            className="nav-orb__backdrop"
            aria-hidden="true"
            onClick={close}
          />
          {layout.nodes.map((node, index) => renderNode(node, index))}
        </div>
      ) : null}
    </>
  );
}

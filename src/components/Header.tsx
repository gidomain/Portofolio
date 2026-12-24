import { useEffect, useRef, useState } from 'react';
import { dict } from '../i18n';

export function Header() {
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = (): void => {
      raf = 0;
      headerRef.current?.classList.toggle('sticky', window.scrollY > 0);
    };
    const onScroll = (): void => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const close = (): void => setOpen(false);

  return (
    <>
      <header className="site-header" ref={headerRef}>
        <div className="container site-header__inner">
          <a href="#hero" className="brand" onClick={close}>
            {dict.hero.brand}
            <span className="brand__dot" aria-hidden="true" />
          </a>

          <nav
            id="site-nav"
            className={`site-nav${open ? ' is-open' : ''}`}
            aria-label={dict.ui.mainNavLabel}
          >
            {dict.nav.map((link, index) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                className="site-nav__link"
                onClick={close}
              >
                <span className="site-nav__num" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {link.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            className="menu-toggle"
            aria-label={open ? dict.ui.menuClose : dict.ui.menuOpen}
            aria-expanded={open}
            aria-controls="site-nav"
            onClick={() => setOpen((value) => !value)}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              aria-hidden="true"
              focusable="false"
            >
              {open ? (
                <>
                  <path
                    d="M3.5 3.5 14.5 14.5M14.5 3.5 3.5 14.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </>
              ) : (
                <>
                  <path
                    d="M2 4.5h14M2 9h14M2 13.5h9"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </>
              )}
            </svg>
          </button>
        </div>
      </header>

      <div
        className={`nav-backdrop${open ? ' is-open' : ''}`}
        aria-hidden="true"
        onClick={close}
      />
    </>
  );
}

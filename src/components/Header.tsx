import { useEffect, useRef, useState } from 'react';
import { asset, heroContent, navLinks } from '../data/portfolio';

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

  return (
    <header ref={headerRef}>
      <a href="#main" className="brand">
        {heroContent.brand}
      </a>
      <div
        className={`menu-btn${open ? ' active' : ''}`}
        role="button"
        tabIndex={0}
        aria-label="Menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setOpen((value) => !value);
          }
        }}
        style={{
          backgroundImage: `url("${asset(
            open ? 'images/close.png' : 'images/menu.png'
          )}")`,
        }}
      />
      <div className={`navigation${open ? ' active' : ''}`}>
        {navLinks.map((link) => (
          <a
            key={link.href}
            href={link.href}
            onClick={() => setOpen(false)}
          >
            {link.label}
          </a>
        ))}
      </div>
    </header>
  );
}

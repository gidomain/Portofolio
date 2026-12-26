import type { MouseEvent } from 'react';
import { dict, activeLocale } from '../../i18n';
import { localePageHref } from '../../lib/paths';

interface FooterProps {
  standalone: boolean;
  hash: string;
}

export function Footer({ standalone, hash }: FooterProps) {
  const footer = dict.footer;
  const targetLocale = activeLocale === 'en' ? 'id' : 'en';
  const backHref = standalone ? '#' : footer.backToTop.href;

  const handleBackToTop = (event: MouseEvent<HTMLAnchorElement>): void => {
    if (!standalone) return;
    event.preventDefault();
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  return (
    <footer className="site-footer">
      <div className="container site-footer__stage">
        <p className="ftr-giant" aria-hidden="true">
          <span>{footer.giantWord}</span>
          <span className="ftr-giant__dot">.</span>
        </p>

        <a
          className="ftr-sticker"
          href={backHref}
          aria-label={footer.backToTop.label}
          onClick={handleBackToTop}
        >
          <svg
            className="ftr-sticker__ring"
            viewBox="0 0 120 120"
            aria-hidden="true"
            focusable="false"
          >
            <defs>
              <path
                id="ftr-ring-path"
                d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0"
              />
            </defs>
            <text>
              <textPath href="#ftr-ring-path">{footer.stickerText}</textPath>
            </text>
          </svg>
          <span className="ftr-sticker__arrow" aria-hidden="true">
            ↑
          </span>
        </a>
      </div>

      <div className="container site-footer__inner">
        <span className="site-footer__identity">{footer.identity}</span>
        <p className="site-footer__copy">{footer.copyright}</p>
        <div className="site-footer__links">
          <a
            className="site-footer__lang"
            href={`${localePageHref(targetLocale)}${hash}`}
            hrefLang={targetLocale}
            lang={targetLocale}
            aria-label={dict.ui.languageSwitch.ariaLabel}
          >
            {dict.ui.languageSwitch.label}
          </a>
          <a
            className="site-footer__top"
            href={backHref}
            onClick={handleBackToTop}
          >
            {footer.backToTop.label}{' '}
            <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}

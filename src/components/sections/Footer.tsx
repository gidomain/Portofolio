import { dict, activeLocale } from '../../i18n';
import { localePageHref } from '../../lib/paths';

export function Footer() {
  const footer = dict.footer;
  const targetLocale = activeLocale === 'en' ? 'id' : 'en';

  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <span className="site-footer__identity">{footer.identity}</span>
        <p className="site-footer__copy">{footer.copyright}</p>
        <div className="site-footer__links">
          <a
            className="site-footer__lang"
            href={localePageHref(targetLocale)}
            hrefLang={targetLocale}
            lang={targetLocale}
            aria-label={dict.ui.languageSwitch.ariaLabel}
          >
            {dict.ui.languageSwitch.label}
          </a>
          <a className="site-footer__top" href={footer.backToTop.href}>
            {footer.backToTop.label}{' '}
            <span aria-hidden="true">&#8593;</span>
          </a>
        </div>
      </div>
    </footer>
  );
}

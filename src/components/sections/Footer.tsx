import { footerContent } from '../../data/portfolio';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <span className="site-footer__identity">{footerContent.identity}</span>
        <p className="site-footer__copy">{footerContent.copyright}</p>
        <a className="site-footer__top" href={footerContent.backToTop.href}>
          {footerContent.backToTop.label}{' '}
          <span aria-hidden="true">&#8593;</span>
        </a>
      </div>
    </footer>
  );
}

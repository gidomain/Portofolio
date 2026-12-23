import { footerContent } from '../../data/portfolio';

export function Footer() {
  return (
    <footer className="footer">
      <span className="footer-title">{footerContent.title}</span>
      <p>
        {footerContent.copyright}
        <a href={footerContent.linkHref}>{footerContent.linkLabel}</a>
        {footerContent.rights}
      </p>
    </footer>
  );
}

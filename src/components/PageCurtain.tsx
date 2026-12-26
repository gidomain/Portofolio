import type { SectionId } from '../i18n/types';
import { dict } from '../i18n';
import { pageIndex } from '../lib/route';

interface PageCurtainProps {
  page: SectionId;
  phase: 'enter' | 'exit';
}

export function PageCurtain({ page, phase }: PageCurtainProps) {
  const item = dict.nav.find((link) => link.id === page) ?? dict.nav[0];
  const index = String(pageIndex(page) + 1).padStart(2, '0');

  return (
    <div className="page-curtain" data-phase={phase} aria-hidden="true">
      <span className="page-curtain__layer page-curtain__layer--back" />
      <span className="page-curtain__layer page-curtain__layer--mid" />
      <span className="page-curtain__layer page-curtain__layer--front" />
      <div className="page-curtain__content">
        <span className="page-curtain__eyebrow">
          Anugrah Ramadhan / Portfolio
        </span>
        <span className="page-curtain__counter">
          <span className="page-curtain__index">{index}</span>
          <span className="page-curtain__total">/ 07</span>
        </span>
        <span className="page-curtain__rule" />
        <span className="page-curtain__title">{item?.label}</span>
        <span className="page-curtain__status">
          <i aria-hidden="true" />
          {dict.ui.curtain.status}
        </span>
      </div>
    </div>
  );
}

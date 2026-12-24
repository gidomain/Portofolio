import { useEffect, useRef, type CSSProperties } from 'react';
import { WORK_IMAGES, WORK_REELS, WORK_TINTS } from '../../data/site';
import { dict } from '../../i18n';
import type { WorkCard } from '../../i18n/types';
import { asset } from '../../lib/paths';

interface WorkDossierDialogProps {
  card: WorkCard | null;
  nextCard: WorkCard | null;
  onClose: () => void;
  onSelect: (card: WorkCard) => void;
}

export function WorkDossierDialog({
  card,
  nextCard,
  onClose,
  onSelect,
}: WorkDossierDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const labels = dict.work.dossier;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!card) {
      if (dialog.open) dialog.close();
      return;
    }

    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    if (!dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
    dialog.scrollTop = 0;

    return () => {
      document.documentElement.style.overflow = prevOverflow;
    };
  }, [card]);

  if (!card) {
    return <dialog ref={dialogRef} className="dossier-dialog" />;
  }

  const reel = WORK_REELS[card.id];
  const poster = asset(reel?.poster ?? WORK_IMAGES[card.id]);
  const tintStyle = { '--card-tint': WORK_TINTS[card.id] } as CSSProperties;

  return (
    <dialog
      ref={dialogRef}
      className="dossier-dialog"
      style={tintStyle}
      aria-labelledby="dossier-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
    >
      <div className="dossier-shell">
        <header className="dossier-top">
          <div className="dossier-badges">
            <span className="dossier-index">{card.index}</span>
            <span className="dossier-cat">{card.category}</span>
            <span className="dossier-status">
              <i aria-hidden="true" />
              {card.status}
            </span>
          </div>
          <button
            type="button"
            className="dossier-close"
            onClick={onClose}
            aria-label={labels.closeLabel}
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

        <div className="dossier-hero">
          <h3 id="dossier-title" className="dossier-title">
            {card.title}
          </h3>
          <p className="dossier-summary">{card.summary}</p>

          <dl className="dossier-facts">
            <div>
              <dt>{labels.orgLabel}</dt>
              <dd>{card.organization}</dd>
            </div>
            <div>
              <dt>{labels.roleLabel}</dt>
              <dd>{card.role}</dd>
            </div>
            <div>
              <dt>{labels.periodLabel}</dt>
              <dd>{card.period}</dd>
            </div>
            <div>
              <dt>{labels.stackLabel}</dt>
              <dd>{card.stack.join(' · ')}</dd>
            </div>
          </dl>
        </div>

        <figure className="dossier-media">
          {reel?.video ? (
            <video
              src={asset(reel.video)}
              poster={poster}
              controls
              playsInline
              preload="metadata"
            />
          ) : (
            <img
              src={poster}
              alt={card.alt}
              width={1200}
              height={750}
              decoding="async"
            />
          )}
        </figure>

        <div className="dossier-grid">
          <section className="dossier-block">
            <p className="dossier-kicker">
              <span aria-hidden="true">//</span> {labels.challengeHeading}
            </p>
            <p className="dossier-copy">{card.challenge}</p>
          </section>

          <section className="dossier-block">
            <p className="dossier-kicker">
              <span aria-hidden="true">//</span> {labels.approachHeading}
            </p>
            <ol className="dossier-steps">
              {card.approach.map((step, index) => (
                <li key={step}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <p>{step}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="dossier-block dossier-block--wide">
            <p className="dossier-kicker">
              <span aria-hidden="true">//</span> {labels.deliverablesHeading}
            </p>
            <ul className="dossier-log">
              {card.deliverables.map((item) => (
                <li key={item.tag}>
                  <code>{item.tag}</code>
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <footer className="dossier-foot">
          <button type="button" className="dossier-btn" onClick={onClose}>
            {labels.closeLabel}
          </button>
          {nextCard && nextCard.id !== card.id ? (
            <button
              type="button"
              className="dossier-btn dossier-btn--next"
              onClick={() => onSelect(nextCard)}
            >
              <span>
                {labels.nextLabel}: {nextCard.title}
              </span>
              <span aria-hidden="true">→</span>
            </button>
          ) : null}
        </footer>
      </div>
    </dialog>
  );
}

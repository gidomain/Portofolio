import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { dict } from '../../i18n';
import type { InsightNote } from '../../i18n/types';
import { Eyebrow } from '../SectionHead';

const ACCENT_VAR: Record<InsightNote['accent'], string> = {
  coral: 'var(--accent)',
  sky: 'var(--accent-2)',
  mint: 'color-mix(in srgb, var(--accent) 52%, var(--accent-2))',
};

const FACE_BG_VAR: Record<InsightNote['accent'], string> = {
  coral: 'var(--accent-surface)',
  sky: 'var(--accent-2-surface)',
  mint: 'var(--accent-surface)',
};

const FACE_FG_VAR: Record<InsightNote['accent'], string> = {
  coral: 'var(--on-accent)',
  sky: 'var(--on-accent-2)',
  mint: 'var(--on-accent)',
};

export function InsightsSection() {
  const insights = dict.insights;
  const [active, setActive] = useState<InsightNote | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const nextNote = useMemo(() => {
    if (!active || insights.items.length < 2) return null;
    const idx = insights.items.findIndex((item) => item.id === active.id);
    if (idx === -1) return insights.items[0] ?? null;
    return insights.items[(idx + 1) % insights.items.length] ?? null;
  }, [active, insights.items]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!active) {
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
  }, [active]);

  const close = useCallback((): void => {
    setActive(null);
    requestAnimationFrame(() => {
      triggerRef.current?.focus({ preventScroll: true });
    });
  }, []);

  return (
    <section
      className="section insights"
      id="insights"
      aria-labelledby="insights-title"
    >
      <div className="container">
        <div className="section-head" data-reveal>
          <Eyebrow>{insights.eyebrow}</Eyebrow>
          <h2 id="insights-title" className="section-title">
            {insights.titleLead}
            <br />
            <span className="is-accent">{insights.titleAccent}</span>
          </h2>
          <p className="section-lead">{insights.intro}</p>
        </div>

        <div className="insights-deck">
          {insights.items.map((note, index) => {
            const style = {
              '--note-c': ACCENT_VAR[note.accent],
              '--note-face-bg': FACE_BG_VAR[note.accent],
              '--note-face-fg': FACE_FG_VAR[note.accent],
              '--tilt': `${[-1.6, 1.1, -0.9][index] ?? 0}deg`,
            } as CSSProperties;

            return (
              <article
                className="insight-card"
                key={note.id}
                style={style}
                data-reveal
              >
                <button
                  type="button"
                  className="insight-card__btn"
                  onClick={(event) => {
                    triggerRef.current = event.currentTarget;
                    setActive(note);
                  }}
                >
                  <div className="insight-card__top">
                    <span className="insight-card__face" aria-hidden="true">
                      {note.initial}
                    </span>
                    <div className="insight-card__meta">
                      <strong>{note.role}</strong>
                      <span>{note.topic}</span>
                    </div>
                    <span className="insight-card__badge">{note.badge}</span>
                  </div>

                  <h3 className="insight-card__title">{note.title}</h3>
                  <p className="insight-card__excerpt">{note.excerpt}</p>

                  <span className="insight-card__foot">
                    <span>{insights.readMore}</span>
                    <span aria-hidden="true">↗</span>
                  </span>
                </button>
              </article>
            );
          })}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className="dossier-dialog insight-dialog"
        aria-labelledby="insight-dialog-title"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) close();
        }}
      >
        {active ? (
          <div
            className="dossier-shell"
            style={{ '--card-tint': ACCENT_VAR[active.accent] } as CSSProperties}
          >
            <header className="dossier-top">
              <div className="dossier-badges">
                <span className="dossier-index">{active.initial}</span>
                <span className="dossier-cat">
                  {active.role} · {active.topic}
                </span>
                <span className="dossier-status">
                  <i aria-hidden="true" />
                  {active.badge}
                </span>
              </div>
              <button
                type="button"
                className="dossier-close"
                onClick={close}
                aria-label={insights.closeLabel}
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
              <h3 id="insight-dialog-title" className="dossier-title">
                {active.title}
              </h3>
              <p className="dossier-summary">{active.excerpt}</p>
            </div>

            <div className="insight-reader">
              {active.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <section className="dossier-block">
              <p className="dossier-kicker">
                <span aria-hidden="true">//</span> {insights.takeawayHeading}
              </p>
              <ol className="dossier-steps">
                {active.takeaways.map((point, idx) => (
                  <li key={point}>
                    <span>{String(idx + 1).padStart(2, '0')}</span>
                    <p>{point}</p>
                  </li>
                ))}
              </ol>
            </section>

            <footer className="dossier-foot">
              <button type="button" className="dossier-btn" onClick={close}>
                {insights.closeLabel}
              </button>
              {nextNote && nextNote.id !== active.id ? (
                <button
                  type="button"
                  className="dossier-btn dossier-btn--next"
                  onClick={() => setActive(nextNote)}
                >
                  <span>
                    {insights.nextLabel}: {nextNote.topic}
                  </span>
                  <span aria-hidden="true">→</span>
                </button>
              ) : null}
            </footer>
          </div>
        ) : null}
      </dialog>
    </section>
  );
}

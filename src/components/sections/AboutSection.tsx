import { useEffect, useMemo, useRef, useState } from 'react';
import { PORTRAIT } from '../../data/site';
import { dict } from '../../i18n';
import { asset } from '../../lib/paths';
import { subscribeScroll } from '../../lib/scroll';
import { SectionHead } from '../SectionHead';

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export function AboutSection() {
  const about = dict.about;
  const morph = about.morph;
  const [stage, setStage] = useState<0 | 1 | 2>(2);
  const [paused, setPaused] = useState(false);

  const statementRef = useRef<HTMLParagraphElement>(null);
  const frameRef = useRef<HTMLElement>(null);

  const statementWords = useMemo(() => {
    const out: Array<{ word: string; accent: boolean }> = [];
    for (const seg of about.statement) {
      const parts = seg.text.trim().split(/\s+/).filter(Boolean);
      for (const word of parts) {
        out.push({ word, accent: Boolean(seg.accent) });
      }
    }
    return out;
  }, [about.statement]);

  /* ---------- Word-by-word scroll lighting (zero React state per frame) ---------- */
  useEffect(() => {
    const el = statementRef.current;
    if (!el) return;
    const words = Array.from(el.querySelectorAll<HTMLElement>('.about-word'));
    if (!words.length) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const showAll = (): void => {
      for (const word of words) word.style.opacity = '1';
    };

    if (reduced.matches) {
      showAll();
      return;
    }

    const update = (): void => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const progress = clamp((vh * 0.86 - rect.top) / (vh * 0.54), 0, 1);
      const total = words.length;
      for (let i = 0; i < total; i += 1) {
        const start = (i / total) * 0.82;
        const local = clamp((progress - start) / 0.18, 0, 1);
        words[i]!.style.opacity = (0.2 + local * 0.8).toFixed(3);
      }
    };

    update();
    const unsubscribe = subscribeScroll(update);
    window.addEventListener('resize', update, { passive: true });
    return () => {
      unsubscribe();
      window.removeEventListener('resize', update);
      showAll();
    };
  }, [statementWords]);

  /* ---------- Gentle auto-cycle for 3-stage SIMRS morph (pauses on hover/offscreen) ---------- */
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let inView = false;
    let timerId = 0;

    const start = (): void => {
      if (timerId || !inView || document.hidden) return;
      timerId = window.setInterval(() => {
        setStage((prev) => ((prev + 1) % 3) as 0 | 1 | 2);
      }, 3600);
    };

    const stop = (): void => {
      if (timerId) {
        window.clearInterval(timerId);
        timerId = 0;
      }
    };

    const onVisibility = (): void => {
      if (document.hidden) stop();
      else start();
    };

    document.addEventListener('visibilitychange', onVisibility);
    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          inView = Boolean(entries[0]?.isIntersecting);
          if (inView) start();
          else stop();
        },
        { threshold: 0.25 }
      );
      io.observe(frame);
    }

    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
      io?.disconnect();
    };
  }, [paused]);

  return (
    <section className="section about" id="about">
      <div className="container">
        <SectionHead eyebrow={about.eyebrow} title={about.title} />

        <div className="about-stage">
          <p className="about-statement" ref={statementRef}>
            {statementWords.map((item, index) => (
              <span
                key={`${item.word}-${index}`}
                className={`about-word${item.accent ? ' is-accent' : ''}`}
              >
                {item.word}{' '}
              </span>
            ))}
          </p>

          <figure
            className="sframe"
            ref={frameRef}
            onPointerEnter={() => setPaused(true)}
            onPointerLeave={() => setPaused(false)}
          >
            <figcaption className="sframe__bar">
              <span className="sframe__label">
                <i className="sframe__hash" aria-hidden="true">
                  #
                </i>{' '}
                {morph.frameLabel}
              </span>
              <div className="s2b-tabs" role="tablist" aria-label={morph.frameLabel}>
                {morph.tabs.map((tab, index) => {
                  const isOn = stage === index;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={isOn}
                      className={`s2b-tab${isOn ? ' is-on' : ''}`}
                      onClick={() => {
                        setPaused(true);
                        setStage(index as 0 | 1 | 2);
                      }}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>
            </figcaption>

            <div className="sframe__media" data-stage={stage}>
              {/* Layer 0: Clinical Workflow Schematic */}
              <div className="s2b__layer s2b__sketch" aria-hidden={stage !== 0}>
                <span className="s2b__caption">{morph.sketchTitle}</span>
                <svg
                  className="s2b__flow-svg"
                  viewBox="0 0 360 220"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="M54 58 H162 V108 H212" />
                  <path d="M162 108 V166 H212" />
                  <path d="M294 108 H326 V166 H294" />
                </svg>
                <ol className="s2b__nodes">
                  {morph.sketchNodes.map((node, index) => (
                    <li key={node} className="s2b__node">
                      <span>{String(index + 1).padStart(2, '0')}</span>
                      <b>{node}</b>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Layer 1: ERD & SQL Relational Wireframe */}
              <div className="s2b__layer s2b__wire" aria-hidden={stage !== 1}>
                <span className="s2b__caption">{morph.erdTitle}</span>
                <div className="s2b__erd">
                  {morph.erdTables.map((table) => (
                    <div className="s2b__table" key={table.name}>
                      <strong>{table.name}</strong>
                      <ul>
                        {table.fields.map((field) => (
                          <li key={field}>{field}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Layer 2: SIMRS Rollout Console UI */}
              <div className="s2b__layer s2b__build" aria-hidden={stage !== 2}>
                <div className="s2b__ui-head">
                  <strong>
                    <i aria-hidden="true" />
                    {morph.uiTitle}
                  </strong>
                  <span>{morph.uiCity}</span>
                </div>
                <div className="s2b__ui-banner">
                  <span className="s2b__ui-badge">{morph.uiBadge}</span>
                  <strong className="s2b__ui-headline">{morph.uiHeadline}</strong>
                  <p className="s2b__ui-subline">{morph.uiSubline}</p>
                </div>
                <div className="s2b__ui-grid">
                  {morph.uiCards.map((cell, index) => (
                    <div
                      key={cell.label}
                      className={`s2b__cell${index === 0 ? ' is-now' : ''}`}
                    >
                      <span>{cell.label}</span>
                      <b>{cell.value}</b>
                    </div>
                  ))}
                </div>
              </div>

              <span className="s2b__edge" aria-hidden="true" />
            </div>

            <p className="sthread">
              <b aria-hidden="true">R</b>
              <span>
                <strong>{morph.noteAuthor}</strong>
                {morph.noteText}
              </span>
            </p>
          </figure>
        </div>

        <div className="about-grid">
          <figure className="about-figure" data-reveal="fade-right">
            <div className="about-figure__frame">
              <div className="about-figure__media">
                <picture>
                  <source srcSet={asset(PORTRAIT.webp)} type="image/webp" />
                  <img
                    src={asset(PORTRAIT.png)}
                    alt={about.portraitAlt}
                    width={1024}
                    height={1536}
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
              </div>
            </div>
            <figcaption className="about-figure__caption">
              {about.portraitCaption}
            </figcaption>
          </figure>

          <div className="about-body" data-reveal="fade-left">
            <p className="about-body__label">{about.bioTitle}</p>

            <ol className="about-bio">
              {about.bio.map((point) => (
                <li className="about-bio__item" key={point.index}>
                  <span className="about-bio__index" aria-hidden="true">
                    {point.index}
                  </span>
                  <p className="about-bio__text">{point.text}</p>
                </li>
              ))}
            </ol>

            <dl className="about-facts">
              {about.facts.map((fact) => (
                <div className="about-fact" key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { WORK_IMAGES, WORK_REELS, WORK_TINTS } from '../../data/site';
import { dict } from '../../i18n';
import type { WorkCard, WorkFilterId } from '../../i18n/types';
import { asset } from '../../lib/paths';
import { subscribeScroll } from '../../lib/scroll';
import { SectionHead } from '../SectionHead';
import { WorkDossierDialog } from './WorkDossierDialog';

const TRAIN_QUERY = '(min-width: 1120px) and (min-height: 800px)';
const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';
const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export function WorkSection() {
  const work = dict.work;
  const [activeFilter, setActiveFilter] = useState<WorkFilterId>('all');
  const [selected, setSelected] = useState<WorkCard | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const trainRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const activeCardRef = useRef<HTMLElement | null>(null);
  const tiltRafRef = useRef(0);
  const tiltNextRef = useRef<{
    el: HTMLElement;
    rx: number;
    ry: number;
    mx: number;
    my: number;
  } | null>(null);

  const counts = useMemo(() => {
    const map: Record<WorkFilterId, number> = {
      all: work.cards.length,
      simrs: 0,
      web: 0,
      ops: 0,
    };
    for (const card of work.cards) map[card.filter] += 1;
    return map;
  }, [work.cards]);

  const filteredCards = useMemo(
    () =>
      activeFilter === 'all'
        ? work.cards
        : work.cards.filter((card) => card.filter === activeFilter),
    [work.cards, activeFilter]
  );

  const nextCard = useMemo(() => {
    if (!selected || filteredCards.length < 2) return null;
    const index = filteredCards.findIndex((item) => item.id === selected.id);
    if (index === -1) return filteredCards[0] ?? null;
    return filteredCards[(index + 1) % filteredCards.length] ?? null;
  }, [selected, filteredCards]);

  /* ---------- Horizontal pinned kinetic train on desktop >= 1024px ---------- */
  useEffect(() => {
    const train = trainRef.current;
    const stage = stageRef.current;
    const track = trackRef.current;
    const bar = barRef.current;
    if (!train || !stage || !track) return;

    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const trainQuery = window.matchMedia(TRAIN_QUERY);
    const cards = Array.from(track.querySelectorAll<HTMLElement>('.wcard'));
    const imgs = cards.map((card) =>
      card.querySelector<HTMLElement>('.work-card__media img, .work-card__media video')
    );

    let active = false;
    let maxShift = 0;
    let stageW = 1;
    let cardCenters: number[] = [];

    const resetInline = (): void => {
      train.classList.remove('is-train');
      train.style.minHeight = '';
      track.style.transform = '';
      if (bar) bar.style.transform = 'scaleX(0)';
      for (const img of imgs) {
        if (img) img.style.setProperty('--img-x', '0%');
      }
    };

    const measure = (): void => {
      if (reducedQuery.matches || !trainQuery.matches) {
        active = false;
        resetInline();
        return;
      }

      // Apply horizontal flex layout first so track.scrollWidth reflects true rail width.
      train.classList.add('is-train');
      track.style.transform = 'translate3d(0, 0, 0)';
      stageW = Math.max(stage.clientWidth, 1);
      const trackW = track.scrollWidth;
      maxShift = Math.max(0, trackW - stageW);

      if (maxShift < 32) {
        active = false;
        resetInline();
        return;
      }

      active = true;
      // Extra vertical travel equals horizontal distance for crisp 1:1 scroll feel.
      train.style.minHeight = `${Math.round(window.innerHeight + maxShift)}px`;
      cardCenters = cards.map((card) => card.offsetLeft + card.offsetWidth * 0.5);
    };

    const update = (): void => {
      if (!active) return;
      const rect = train.getBoundingClientRect();
      const travel = Math.max(rect.height - window.innerHeight, 1);
      const progress = clamp(-rect.top / travel, 0, 1);
      const shift = progress * maxShift;

      track.style.transform = `translate3d(${(-shift).toFixed(1)}px, 0, 0)`;
      if (bar) bar.style.transform = `scaleX(${progress.toFixed(4)})`;

      // Inner image horizontal parallax from cached centers (zero per-card DOM reads).
      for (let i = 0; i < imgs.length; i += 1) {
        const img = imgs[i];
        if (!img) continue;
        const viewCenter = (cardCenters[i]! - shift) / stageW;
        const offsetPct = clamp((viewCenter - 0.5) * 16, -9, 9);
        img.style.setProperty('--img-x', `${offsetPct.toFixed(2)}%`);
      }
    };

    const onResize = (): void => {
      measure();
      update();
    };

    measure();
    update();

    const unsubscribeScroll = subscribeScroll(update);
    window.addEventListener('resize', onResize, { passive: true });
    trainQuery.addEventListener('change', onResize);
    reducedQuery.addEventListener('change', onResize);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(onResize);
      ro.observe(stage);
    }

    return () => {
      unsubscribeScroll();
      window.removeEventListener('resize', onResize);
      trainQuery.removeEventListener('change', onResize);
      reducedQuery.removeEventListener('change', onResize);
      ro?.disconnect();
      resetInline();
    };
  }, [filteredCards]);

  /* ---------- 3D perspective tilt + cursor spotlight glare (rAF, zero React state) ---------- */
  // shortcut: tilt & spotlight glare run on fine desktop pointers only; revisit if touch tilt is requested.
  const flushTilt = useCallback((): void => {
    tiltRafRef.current = 0;
    const next = tiltNextRef.current;
    if (!next) return;
    next.el.style.setProperty('--rx', `${next.rx.toFixed(2)}deg`);
    next.el.style.setProperty('--ry', `${next.ry.toFixed(2)}deg`);
    next.el.style.setProperty('--mx', `${next.mx.toFixed(1)}%`);
    next.el.style.setProperty('--my', `${next.my.toFixed(1)}%`);
  }, []);

  const handleCardPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLElement>): void => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      if (
        !window.matchMedia(FINE_POINTER_QUERY).matches ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        return;
      }
      const el = event.currentTarget;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = clamp((event.clientX - rect.left) / rect.width, 0, 1);
      const py = clamp((event.clientY - rect.top) / rect.height, 0, 1);
      tiltNextRef.current = {
        el,
        rx: (0.5 - py) * 7.5,
        ry: (px - 0.5) * 8.5,
        mx: px * 100,
        my: py * 100,
      };
      if (!tiltRafRef.current) {
        tiltRafRef.current = requestAnimationFrame(flushTilt);
      }
    },
    [flushTilt]
  );

  const handleCardPointerLeave = useCallback(
    (event: ReactPointerEvent<HTMLElement>): void => {
      const el = event.currentTarget;
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
      el.style.setProperty('--mx', '50%');
      el.style.setProperty('--my', '50%');
      const video = el.querySelector<HTMLVideoElement>('video');
      if (video && !video.paused) video.pause();
    },
    []
  );

  const handleCardPointerEnter = useCallback(
    (event: ReactPointerEvent<HTMLElement>): void => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const video = event.currentTarget.querySelector<HTMLVideoElement>('video');
      if (video) {
        void video.play().catch(() => {});
      }
    },
    []
  );

  useEffect(() => {
    return () => {
      if (tiltRafRef.current) cancelAnimationFrame(tiltRafRef.current);
    };
  }, []);

  const handleFilterChange = (nextFilter: WorkFilterId): void => {
    setActiveFilter(nextFilter);
    const section = sectionRef.current;
    if (section) {
      const top = section.getBoundingClientRect().top + window.scrollY - 84;
      if (window.scrollY > top + 80) {
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }
    }
  };

  const openDossier = (card: WorkCard, triggerEl: HTMLElement | null): void => {
    activeCardRef.current = triggerEl;
    setSelected(card);
  };

  const closeDossier = useCallback((): void => {
    setSelected(null);
    requestAnimationFrame(() => {
      activeCardRef.current?.focus({ preventScroll: true });
    });
  }, []);

  const statusText = work.countStatus
    .replace('{shown}', String(filteredCards.length))
    .replace('{total}', String(work.cards.length));

  return (
    <section
      className="section work"
      id="work"
      ref={sectionRef}
      aria-labelledby="work-title"
    >
      <div className="work-train" ref={trainRef}>
        <div className="work-train__pin" ref={stageRef}>
          <div className="container work-train__head">
            <div className="work-train__intro">
              <SectionHead
                eyebrow={work.eyebrow}
                title={work.title}
                lead={work.intro}
              />
            </div>

            <div className="work-train__controls">
              <div
                className="work-chips"
                role="group"
                aria-label={work.filterAria}
              >
                {work.filters.map((filter) => {
                  const isOn = activeFilter === filter.id;
                  return (
                    <button
                      key={filter.id}
                      type="button"
                      className={`work-chip${isOn ? ' is-on' : ''}`}
                      aria-pressed={isOn}
                      onClick={() => handleFilterChange(filter.id)}
                    >
                      <span>{filter.label}</span>
                      <span className="work-chip__count" aria-hidden="true">
                        {counts[filter.id]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="work-train__rail-meta">
                <span className="work-train__hint">{work.scrollHint}</span>
                <span className="work-train__bar" aria-hidden="true">
                  <i ref={barRef} />
                </span>
              </div>
            </div>
          </div>

          <p className="sr-only" aria-live="polite">
            {statusText}
          </p>

          <div className="work-train__viewport">
            <ol className="work-train__track" ref={trackRef}>
              {filteredCards.map((card) => {
                const reel = WORK_REELS[card.id];
                const poster = asset(reel?.poster ?? WORK_IMAGES[card.id]);
                const style = {
                  '--card-tint': WORK_TINTS[card.id],
                } as CSSProperties;

                return (
                  <li className="wcard" key={card.id}>
                    <article
                      className="work-card"
                      style={style}
                      onPointerEnter={handleCardPointerEnter}
                      onPointerMove={handleCardPointerMove}
                      onPointerLeave={handleCardPointerLeave}
                    >
                      <button
                        type="button"
                        className="work-card__trigger"
                        onClick={(event) =>
                          openDossier(card, event.currentTarget)
                        }
                        aria-label={`${card.title} — ${work.openDossier}`}
                      >
                        <span className="work-card__glare" aria-hidden="true" />

                        <div className="work-card__media">
                          <span className="work-card__index">{card.index}</span>
                          <span className="work-card__status">
                            <i aria-hidden="true" />
                            {card.status}
                          </span>
                          {reel?.video ? (
                            <video
                              src={asset(reel.video)}
                              poster={poster}
                              muted
                              loop
                              playsInline
                              preload="none"
                            />
                          ) : (
                            <img
                              src={poster}
                              alt={card.alt}
                              width={800}
                              height={500}
                              loading="lazy"
                              decoding="async"
                            />
                          )}
                        </div>

                        <div className="work-card__body">
                          <div className="work-card__top">
                            <span className="work-card__category">
                              {card.category}
                            </span>
                            <span className="work-card__period">
                              {card.period}
                            </span>
                          </div>

                          <h3 className="work-card__title">{card.title}</h3>
                          <p className="work-card__summary">{card.summary}</p>

                          <div className="work-card__foot">
                            <ul
                              className="work-card__tags"
                              aria-label={work.tagsAria}
                            >
                              {card.stack.map((tag) => (
                                <li className="tag" key={tag}>
                                  {tag}
                                </li>
                              ))}
                            </ul>
                            <span className="work-card__cta" aria-hidden="true">
                              {work.openDossier} ↗
                            </span>
                          </div>
                        </div>
                      </button>
                    </article>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>

      <WorkDossierDialog
        card={selected}
        nextCard={nextCard}
        onClose={closeDossier}
        onSelect={setSelected}
      />
    </section>
  );
}

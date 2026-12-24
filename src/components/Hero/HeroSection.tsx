import {
  useCallback,
  useRef,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import { dict } from '../../i18n';
import { PORTRAIT, SOCIAL_LINKS } from '../../data/site';
import { asset } from '../../lib/paths';
import { useHeroMotion } from '../../hooks/useHeroMotion';
import { ChannelIcon } from '../icons/ChannelIcon';

interface HeroSectionProps {
  reduced: boolean;
  heroRef: RefObject<HTMLElement | null>;
  introRef: RefObject<HTMLParagraphElement | null>;
  scrubRef: RefObject<number>;
  presenceTyping: boolean;
}

const GIANT_LETTERS = Array.from(dict.hero.giant);
const isMiddleLetter = (index: number, total: number): boolean =>
  index > 0 && index < total - 1;
const INTRO_CHARS = Array.from(dict.hero.intro);

export function HeroSection({
  reduced,
  heroRef,
  introRef,
  scrubRef,
  presenceTyping,
}: HeroSectionProps) {
  const portraitRef = useRef<HTMLElement | null>(null);

  const handlePortraitMove = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (reduced || (e.pointerType !== 'mouse' && e.pointerType !== 'pen')) {
        return;
      }
      const el = portraitRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const x = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100));
      const y = Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100));
      el.style.setProperty('--gx', `${x.toFixed(1)}%`);
      el.style.setProperty('--gy', `${y.toFixed(1)}%`);
      const inEyeHotspot = y >= 12 && y <= 42 && x >= 25 && x <= 75;
      el.dataset.gojo = inEyeHotspot ? 'active' : 'idle';
    },
    [reduced]
  );

  const handlePortraitLeave = useCallback(() => {
    const el = portraitRef.current;
    if (el) el.dataset.gojo = 'idle';
  }, []);

  useHeroMotion({
    heroRef,
    scrubRef,
    reduced,
    presenceTyping,
  });

  return (
    <section
      className="vh-hero"
      id="hero"
      ref={heroRef}
      aria-labelledby="hero-title"
    >
      <div className="vh-stage">
        <div className="vh-quantum" aria-hidden="true">
          <span className="vh-quantum__ring vh-quantum__ring--outer" />
          <span className="vh-quantum__ring vh-quantum__ring--inner" />
          <span className="vh-quantum__axis vh-quantum__axis--h" />
          <span className="vh-quantum__axis vh-quantum__axis--v" />
        </div>

        <p className="vh-giant vh-giant--back" aria-hidden="true">
          {GIANT_LETTERS.map((letter, index) => (
            <span
              key={`back-${letter}-${index}`}
              className={`vh-ch${
                isMiddleLetter(index, GIANT_LETTERS.length) ? ' is-stroke' : ' is-ghost'
              }`}
            >
              <span className="vh-ch__in">{letter}</span>
            </span>
          ))}
        </p>

        <figure
          className="vh-portrait"
          ref={portraitRef}
          data-gojo="idle"
          onPointerMove={handlePortraitMove}
          onPointerLeave={handlePortraitLeave}
        >
          <div className="vh-portrait__tilt">
            <div className="vh-portrait__inner">
              <picture>
                <source srcSet={asset(PORTRAIT.webp)} type="image/webp" />
                <img
                  src={asset(PORTRAIT.png)}
                  alt={dict.hero.portraitAlt}
                  width={1024}
                  height={1536}
                  fetchPriority="high"
                  decoding="async"
                />
              </picture>
              <span className="vh-portrait__gojo" aria-hidden="true" />
            </div>
          </div>
        </figure>

        <p className="vh-giant vh-giant--front" aria-hidden="true">
          {GIANT_LETTERS.map((letter, index) => (
            <span
              key={`front-${letter}-${index}`}
              className={`vh-ch${
                isMiddleLetter(index, GIANT_LETTERS.length) ? ' is-ghost' : ''
              }`}
            >
              <span className="vh-ch__in">{letter}</span>
            </span>
          ))}
        </p>

        <div className="vh-copy">
          <div className="vh-lead">
            <p className="vh-label">
              <span className="vh-label__slash">//</span>{' '}
              {dict.hero.label}
            </p>
            <h1 className="vh-title" id="hero-title">
              {dict.hero.titleLines.map((line) => (
                <span className="vh-line" key={line.text}>
                  <span>
                    {line.highlight ? (
                      <span className="hl">{line.text}</span>
                    ) : (
                      line.text
                    )}
                  </span>
                </span>
              ))}
            </h1>
          </div>

          <div className="vh-side">
            <p className="vh-intro" ref={introRef}>
              {INTRO_CHARS.map((char, index) => (
                <span className="vh-char" key={index}>
                  {char}
                </span>
              ))}
            </p>

            <div className="vh-btns">
              {dict.hero.buttons.map((button) => (
                <a
                  key={button.href}
                  href={button.href}
                  className={`vh-btn vh-btn--${button.variant}`}
                >
                  <span className="vh-btn__roll">
                    <span>{button.label}</span>
                    <span aria-hidden="true">{button.label}</span>
                  </span>
                  <span className="vh-btn__ico" aria-hidden="true">
                    ↗
                  </span>
                </a>
              ))}
            </div>

            <div className="vh-socials">
              {dict.hero.socials.map((social) => {
                const link = SOCIAL_LINKS[social.id];
                return (
                  <a
                    key={social.id}
                    href={link.href}
                    target={link.external ? '_blank' : undefined}
                    rel={link.external ? 'noopener noreferrer' : undefined}
                    aria-label={social.label}
                  >
                    <ChannelIcon name={social.id} />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        <div className="vh-meta">
          <span className="vh-avail">
            <i aria-hidden="true" /> {dict.hero.availability}
          </span>
          <span className="vh-meta__right">
            <span className="vh-scroll">
              {dict.hero.scrollLabel}{' '}
              <span aria-hidden="true">↓</span>
            </span>
          </span>
        </div>
      </div>
    </section>
  );
}

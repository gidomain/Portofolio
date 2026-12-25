import type { RefObject } from 'react';
import { dict } from '../../i18n';
import { HERO_PARALLAX, SOCIAL_LINKS } from '../../data/site';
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

        <figure className="vh-portrait">
          <div className="vh-portrait__tilt">
            <div className="vh-portrait__inner">
              <div className="vh-px" data-parallax="idle" data-phase="idle">
                <div className="vh-px__backdrop" aria-hidden="true">
                  <img
                    className="vh-px__layer vh-px__sky"
                    src={asset(HERO_PARALLAX.sky)}
                    alt=""
                    width={900}
                    height={1600}
                    fetchPriority="low"
                    decoding="async"
                  />
                </div>

                <img
                  className="vh-px__layer vh-px__clouds"
                  src={asset(HERO_PARALLAX.clouds)}
                  alt=""
                  aria-hidden="true"
                  width={900}
                  height={1600}
                  fetchPriority="low"
                  decoding="async"
                />

                <div className="vh-px__subject">
                  <img
                    className="vh-px__layer vh-px__user-idle"
                    src={asset(HERO_PARALLAX.userIdle)}
                    alt={dict.hero.portraitAlt}
                    width={900}
                    height={1600}
                    fetchPriority="high"
                    decoding="async"
                  />
                  <img
                    className="vh-px__layer vh-px__user-pose"
                    src={asset(HERO_PARALLAX.userPose)}
                    alt=""
                    aria-hidden="true"
                    width={900}
                    height={1600}
                    fetchPriority="low"
                    decoding="async"
                  />
                  <img
                    className="vh-px__layer vh-px__gojo-pose"
                    src={asset(HERO_PARALLAX.gojoPose)}
                    alt=""
                    aria-hidden="true"
                    width={900}
                    height={1600}
                    fetchPriority="low"
                    decoding="async"
                  />
                </div>

                <img
                  className="vh-px__layer vh-px__debris"
                  src={asset(HERO_PARALLAX.debris)}
                  alt=""
                  aria-hidden="true"
                  width={900}
                  height={1600}
                  fetchPriority="low"
                  decoding="async"
                />

                <div className="vh-px__orbs" aria-hidden="true">
                  <img
                    className="vh-px__orb vh-px__orb--red"
                    src={asset(HERO_PARALLAX.orbRed)}
                    alt=""
                    width={640}
                    height={640}
                    fetchPriority="low"
                    decoding="async"
                  />
                  <img
                    className="vh-px__orb vh-px__orb--blue"
                    src={asset(HERO_PARALLAX.orbBlue)}
                    alt=""
                    width={640}
                    height={640}
                    fetchPriority="low"
                    decoding="async"
                  />
                  <span className="vh-px__flash" />
                </div>
              </div>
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

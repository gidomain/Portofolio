import { useRef } from 'react';
import { aboutContent, asset, heroContent } from '../../data/portfolio';
import { useHeroMotion } from '../../hooks/useHeroMotion';
import { usePresence } from '../../hooks/usePresence';
import { PresenceLayer } from './PresenceLayer';
import { PresenceToggle } from './PresenceToggle';

interface HeroSectionProps {
  reduced: boolean;
  mobile: boolean;
}

const GIANT_LETTERS = Array.from(heroContent.giant);
const INTRO_CHARS = Array.from(heroContent.intro);

export function HeroSection({ reduced, mobile }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLParagraphElement>(null);
  const scrubRef = useRef(0);
  const supported = !mobile;

  const presence = usePresence({
    layerRef,
    introRef,
    scrubRef,
    reduced,
    supported,
  });

  useHeroMotion({
    heroRef,
    scrubRef,
    reduced,
    presenceTyping: presence.enabled,
  });

  return (
    <section
      className="vh-hero"
      id="main"
      ref={heroRef}
      aria-labelledby="hero-title"
    >
      <div className="vh-stage">
        <p className="vh-giant" aria-hidden="true">
          {GIANT_LETTERS.map((letter, index) => (
            <span
              key={`${letter}-${index}`}
              className={`vh-ch${
                heroContent.isStrokeLetter(index, GIANT_LETTERS.length)
                  ? ' is-stroke'
                  : ''
              }`}
            >
              <span className="vh-ch__in">{letter}</span>
            </span>
          ))}
        </p>

        <figure className="vh-portrait">
          <div className="vh-portrait__inner">
            <picture>
              <source
                srcSet={asset(aboutContent.imageWebp)}
                type="image/webp"
              />
              <img
                src={asset(aboutContent.image)}
                alt="Anugrah Muhammad Ramadhan"
                width={1024}
                height={1536}
                fetchPriority="high"
                decoding="async"
              />
            </picture>
          </div>
        </figure>

        <div className="vh-copy">
          <div className="vh-lead">
            <p className="vh-label">
              <span className="vh-label__slash">//</span>{' '}
              {heroContent.label}
            </p>
            <h1 className="vh-title" id="hero-title">
              {heroContent.titleLines.map((line) => (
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
              {heroContent.buttons.map((button) => (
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
                    &#8599;
                  </span>
                </a>
              ))}
            </div>

            <div className="vh-socials">
              {heroContent.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target={social.external ? '_blank' : undefined}
                  rel={social.external ? 'noopener' : undefined}
                  aria-label={social.label}
                >
                  <i className={social.icon} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="vh-meta">
          <span className="vh-avail">
            <i aria-hidden="true" /> {heroContent.availability}
          </span>
          <span className="vh-meta__right">
            <PresenceToggle
              label={presence.label}
              pressed={presence.pressed}
              disabled={presence.disabled}
              onToggle={presence.toggle}
            />
            <span className="vh-scroll">
              {heroContent.scrollLabel}{' '}
              <span aria-hidden="true">&#8595;</span>
            </span>
          </span>
        </div>
      </div>

      <PresenceLayer layerRef={layerRef} />
    </section>
  );
}

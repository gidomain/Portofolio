import { Fragment } from 'react';
import { PORTRAIT } from '../../data/site';
import { dict } from '../../i18n';
import { asset } from '../../lib/paths';
import { SectionHead } from '../SectionHead';

export function AboutSection() {
  const about = dict.about;

  return (
    <section className="section about" id="about">
      <div className="container">
        <SectionHead eyebrow={about.eyebrow} title={about.title} />

        <p className="about-statement">
          {about.statement.map((segment, index) => (
            <Fragment key={index}>
              {segment.accent ? (
                <span className="is-accent">{segment.text}</span>
              ) : (
                segment.text
              )}
            </Fragment>
          ))}
        </p>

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

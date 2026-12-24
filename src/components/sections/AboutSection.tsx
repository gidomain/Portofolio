import { Fragment } from 'react';
import { aboutContent, asset } from '../../data/portfolio';

export function AboutSection() {
  return (
    <section className="section about" id="about">
      <div className="container">
        <div className="section-head" data-reveal>
          <p className="eyebrow">
            <span className="eyebrow__marker" aria-hidden="true">
              //
            </span>
            {aboutContent.eyebrow.replace(/^\/\/\s*/, '')}
          </p>
          <h2 className="section-title">{aboutContent.title}</h2>
        </div>

        <p className="about-statement">
          {aboutContent.statement.map((segment, index) => (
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
                  <source
                    srcSet={asset(aboutContent.imageWebp)}
                    type="image/webp"
                  />
                  <img
                    src={asset(aboutContent.image)}
                    alt="Anugrah Muhammad Ramadhan"
                    width={1024}
                    height={1536}
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
              </div>
            </div>
            <figcaption className="about-figure__caption">
              {aboutContent.portraitCaption}
            </figcaption>
          </figure>

          <div className="about-body" data-reveal="fade-left">
            <p className="about-body__label">{aboutContent.bioTitle}</p>

            <ol className="about-bio">
              {aboutContent.bio.map((point) => (
                <li className="about-bio__item" key={point.index}>
                  <span className="about-bio__index" aria-hidden="true">
                    {point.index}
                  </span>
                  <p className="about-bio__text">{point.text}</p>
                </li>
              ))}
            </ol>

            <dl className="about-facts">
              {aboutContent.facts.map((fact) => (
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

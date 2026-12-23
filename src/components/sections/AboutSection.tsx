import { Fragment } from 'react';
import { aboutContent, asset } from '../../data/portfolio';

export function AboutSection() {
  return (
    <section className="about" id="about">
      <div className="title reveal">
        <h2
          className="section-title"
          data-aos="fade-up"
          data-aos-duration="1000"
        >
          {aboutContent.title}
        </h2>
      </div>
      <div className="content">
        <div className="column col-left reveal">
          <div
            className="img-card"
            data-aos="fade-right"
            data-aos-duration="2000"
            data-aos-delay="200"
          >
            <img src={asset(aboutContent.image)} alt="" />
          </div>
        </div>
        <div className="column col-right reveal">
          <h2
            className="content-title"
            data-aos="fade-left"
            data-aos-duration="1000"
            data-aos-delay="200"
          >
            {aboutContent.heading}
          </h2>
          <p
            className="paragraph-text"
            data-aos="flip-up"
            data-aos-duration="1000"
            data-aos-delay="400"
          >
            {aboutContent.paragraphs.map((paragraph, index) => (
              <Fragment key={index}>
                {paragraph}
                {index < aboutContent.paragraphs.length - 1 && (
                  <>
                    <br />
                    <br />
                  </>
                )}
              </Fragment>
            ))}
          </p>
          <a
            href={aboutContent.buttonHref}
            className="btn"
            data-aos="zoom-out-left"
            data-aos-duration="1000"
            data-aos-delay="600"
          >
            {aboutContent.buttonLabel}
          </a>
        </div>
      </div>
    </section>
  );
}

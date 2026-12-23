import { skillsContent } from '../../data/portfolio';

export function SkillsSection() {
  return (
    <section className="skills" id="skills">
      <div className="title">
        <h2
          className="section-title"
          data-aos="fade-up"
          data-aos-duration="1000"
        >
          {skillsContent.title}
        </h2>
      </div>
      <div className="content">
        <div className="column col-left">
          <h2
            className="content-title"
            data-aos="fade-right"
            data-aos-duration="1000"
            data-aos-delay="200"
          >
            {skillsContent.heading}
          </h2>
          <div
            className="paragraph-text"
            data-aos="flip-down"
            data-aos-duration="1000"
            data-aos-delay="300"
          >
            {skillsContent.paragraph}
          </div>
          <a
            href={skillsContent.buttonHref}
            className="btn"
            data-aos="zoom-in-right"
            data-aos-duration="1000"
            data-aos-delay="400"
          >
            {skillsContent.buttonLabel}
          </a>
        </div>
        <div className="column col-right">
          {skillsContent.bars.map((bar) => (
            <div className="bar" key={bar.name}>
              <div
                className="info"
                data-aos="flip-up"
                data-aos-duration="1000"
                data-aos-delay={bar.infoDelay}
              >
                <span>{bar.name}</span>
                <span>{bar.percent}%</span>
              </div>
              <div
                className={`line ${bar.className}`}
                data-aos="zoom-in-right"
                data-aos-duration="1000"
                data-aos-delay={bar.lineDelay}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

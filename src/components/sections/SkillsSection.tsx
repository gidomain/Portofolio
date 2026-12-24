import { skillsContent } from '../../data/portfolio';

export function SkillsSection() {
  return (
    <section className="section skills" id="skills">
      <div className="container">
        <div className="section-head" data-reveal>
          <p className="eyebrow">
            <span className="eyebrow__marker" aria-hidden="true">
              //
            </span>
            {skillsContent.eyebrow.replace(/^\/\/\s*/, '')}
          </p>
          <h2 className="section-title">{skillsContent.title}</h2>
        </div>

        <div className="skills-top" data-reveal>
          <h3 className="skills-heading">{skillsContent.heading}</h3>
          <p className="skills-summary">{skillsContent.summary}</p>
        </div>

        <div className="skills-grid">
          {skillsContent.groups.map((group) => (
            <article className="skill-card" key={group.index} data-reveal>
              <div className="skill-card__head">
                <span className="skill-card__index" aria-hidden="true">
                  {group.index}
                </span>
                <h3 className="skill-card__title">{group.title}</h3>
              </div>
              <ul className="skill-card__items" aria-label={group.title}>
                {group.items.map((item) => (
                  <li className="skill-chip" key={item}>
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

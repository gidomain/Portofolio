import { dict } from '../../i18n';
import { SectionHead } from '../SectionHead';

export function SkillsSection() {
  const skills = dict.skills;

  return (
    <section className="section skills" id="skills">
      <div className="container">
        <SectionHead eyebrow={skills.eyebrow} title={skills.title} />

        <div className="skills-top" data-reveal>
          <h3 className="skills-heading">{skills.heading}</h3>
          <p className="skills-summary">{skills.summary}</p>
        </div>

        <div className="skills-grid">
          {skills.groups.map((group) => (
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

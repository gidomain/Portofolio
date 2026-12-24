import { dict, formatCount } from '../../i18n';
import { Eyebrow } from '../SectionHead';

export function CareerSection() {
  const career = dict.career;
  const { entries } = career;

  return (
    <section className="section career" id="career" aria-labelledby="career-title">
      <div className="container career-layout">
        <div className="career-sticky" data-reveal>
          <Eyebrow>{career.eyebrow}</Eyebrow>
          <h2 id="career-title" className="section-title">
            {career.heading}
          </h2>
          <p className="section-lead">{career.intro}</p>
          <span className="career-block__count">
            {formatCount(career.countLabel, entries.length)}
          </span>
        </div>

        <ol className="career-list">
          {entries.map((entry) => (
            <li className="career-row" key={entry.index} data-reveal>
              <span className="career-row__rule" aria-hidden="true" />
              <div className="career-row__meta">
                <span className="career-row__index">{entry.index}</span>
                <span className="career-row__period">{entry.period}</span>
              </div>
              <div className="career-row__main">
                <h3 className="career-row__role">{entry.role}</h3>
                <p className="career-row__company">{entry.company}</p>
                <p className="career-row__scope">{entry.scope}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

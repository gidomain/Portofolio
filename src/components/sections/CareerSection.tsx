import { dict, formatCount } from '../../i18n';
import { SectionHead } from '../SectionHead';

export function CareerSection() {
  const career = dict.career;
  const { columns, entries } = career;

  return (
    <section className="section career" id="career">
      <div className="container">
        <SectionHead
          eyebrow={career.eyebrow}
          title={career.title}
          lead={career.intro}
        />

        <div className="career-block" data-reveal>
          <div className="career-block__head">
            <h3 className="career-block__title">{career.heading}</h3>
            <span className="career-block__count">
              {formatCount(career.countLabel, entries.length)}
            </span>
          </div>

          <div className="career-head" aria-hidden="true">
            <span>{columns.index}</span>
            <span>{columns.role}</span>
            <span>{columns.company}</span>
            <span>{columns.scope}</span>
          </div>

          <ol className="career-list">
            {entries.map((entry) => (
              <li className="career-row" key={entry.index}>
                <div className="career-row__meta">
                  <span className="career-row__index">{entry.index}</span>
                  <span className="career-row__period">{entry.period}</span>
                </div>
                <h3 className="career-row__role">{entry.role}</h3>
                <p className="career-row__company">{entry.company}</p>
                <p className="career-row__scope">{entry.scope}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

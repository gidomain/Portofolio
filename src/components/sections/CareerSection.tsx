import { careerContent } from '../../data/portfolio';

export function CareerSection() {
  const { columns, entries } = careerContent;

  return (
    <section className="section career" id="career">
      <div className="container">
        <div className="section-head" data-reveal>
          <p className="eyebrow">
            <span className="eyebrow__marker" aria-hidden="true">
              //
            </span>
            {careerContent.eyebrow.replace(/^\/\/\s*/, '')}
          </p>
          <h2 className="section-title">{careerContent.title}</h2>
          <p className="section-lead">{careerContent.intro}</p>
        </div>

        <div className="career-block" data-reveal>
          <div className="career-block__head">
            <h3 className="career-block__role">{careerContent.heading}</h3>
            <span className="career-block__count">
              {String(entries.length).padStart(2, '0')} Pengalaman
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
                  <span className="career-row__region">{entry.period}</span>
                </div>
                <h3 className="career-row__hospital">{entry.role}</h3>
                <p className="career-row__role">{entry.company}</p>
                <p className="career-row__scope">{entry.scope}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

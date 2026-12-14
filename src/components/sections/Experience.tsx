import {experience} from "@/data/experience";


export default function Experience() {
  const experienceEntries = (
  <ol>
    {experience.map((entry) => (
      <li key={entry.company} className="border-t border-border py-10">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold">{entry.company}</h3>
            <p className="text-sm text-muted">{entry.role}</p>
          </div>
          <div className="text-sm text-muted sm:text-right">
            <p>{entry.dates}</p>
            <p>{entry.location}</p>
          </div>
        </div>
        {entry.focusAreas.map((focusArea, index) => (
          <div key={index} className="mt-4">
            {focusArea.title && (
              <h4 className="text-base font-semibold">{focusArea.title}</h4>
            )}
            {focusArea.description && (
              <p className="text-sm text-muted">{focusArea.description}</p>
            )}
            <ul className="list-disc list-inside mt-2">
              {focusArea.highlights.map((highlight, idx) => (
                <li key={idx} className="text-sm text-muted">
                  {highlight}
                </li>
              ))}
            </ul>
            {focusArea.technologies.length > 0 && (
              <p className="text-sm text-muted mt-2">
                <strong>Technologies:</strong> {focusArea.technologies.join(" · ")}
              </p>
            )}
          </div>
        ))}
      </li>
    ))}
  </ol>
  );

  return (
    <section
    id="experience"
    aria-labelledby="experience-heading"
    className="border-t border-border py-16 sm:py-24"
    >
      <h2
        id="experience-heading"
        className="text-2xl font-semibold tracking-tight sm:text-3xl"
      >
        Experience
      </h2>
      {experienceEntries}
    </section>
  );
}

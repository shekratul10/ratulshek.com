import { experience } from "@/data/experience";

export default function Experience() {
  return (
    <section id="experience" className="section-shell grid gap-10 border-b border-[var(--portfolio-border)] md:grid-cols-[1fr_2fr] md:gap-16">
      <div><p className="section-label">03 / EXPERIENCE</p><h2 className="section-heading">Where I&apos;ve worked.</h2></div>
      <ol className="border-t border-[var(--portfolio-border)]">{experience.map((entry) => <li key={entry.company} className="border-b border-[var(--portfolio-border)] py-7 last:border-0">
        <div className="flex flex-wrap justify-between gap-2"><div><h3 className="text-lg font-semibold text-[var(--portfolio-strong)]">{entry.company}</h3><p className="mt-1 text-sm text-[var(--portfolio-accent)]">{entry.role}</p></div><p className="font-mono text-xs text-[var(--portfolio-secondary)]">{entry.dates} · {entry.location}</p></div>
        <div className="mt-5 space-y-3">{entry.focusAreas.map((area, index) => <p key={index} className="text-sm leading-7 text-[var(--portfolio-muted)]">{area.title && <span className="font-medium text-[var(--portfolio-strong)]">{area.title}. </span>}{area.description || area.highlights[0]}</p>)}</div>
      </li>)}</ol>
    </section>
  );
}

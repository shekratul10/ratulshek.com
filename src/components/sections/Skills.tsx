import { skillGroups } from "@/data/skills";

export default function Skills() {
  return <section id="skills" className="section-shell border-b border-[var(--portfolio-border)]"><p className="section-label">04 / TOOLKIT</p><h2 className="section-heading">Tools of the trade.</h2><div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{skillGroups.map((group) => <div key={group.name}><h3 className="font-mono text-xs uppercase tracking-wider text-[var(--portfolio-accent)]">{group.name}</h3><p className="mt-3 text-sm leading-7 text-[var(--portfolio-muted)]">{group.items.join(" · ")}</p></div>)}</div></section>;
}

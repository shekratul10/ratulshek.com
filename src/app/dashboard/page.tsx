import Link from "next/link";
import { tools } from "@/data/dashboard";

export default function Dashboard() {
  return <main id="main-content" className="dashboard-shell"><p className="section-label">PERSONAL / DASHBOARD</p><h1 className="dashboard-title">Your tools, in one place.</h1><p className="dashboard-intro">A home for the things you like to keep an eye on.</p><div className="mt-10 grid gap-4 md:grid-cols-3">{tools.map(tool => <Link key={tool.href} href={tool.href} className="dashboard-card group flex min-h-56 flex-col"><div className="flex justify-between font-mono text-xs text-[var(--portfolio-secondary)]"><span>{tool.label}</span><span>{tool.number}</span></div><h2 className="mt-8 text-xl font-semibold text-[var(--portfolio-strong)]">{tool.title}</h2><p className="mt-3 text-sm leading-6 text-[var(--portfolio-muted)]">{tool.description}</p><span className="mt-auto pt-6 text-sm font-medium text-[var(--portfolio-accent)]">Open tool <span aria-hidden="true">↗</span></span></Link>)}</div></main>;
}

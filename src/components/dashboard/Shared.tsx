import Link from "next/link";
import type { ReactNode } from "react";
export function DashboardHeader({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children?: ReactNode }) {
  return <><Link href="/dashboard" className="text-sm text-[var(--portfolio-muted)] hover:text-[var(--portfolio-accent)]">← Dashboard</Link><div className="mt-8 flex flex-wrap items-end justify-between gap-5"><div><p className="section-label">{eyebrow}</p><h1 className="dashboard-title">{title}</h1><p className="dashboard-intro">{description}</p></div>{children}</div></>;
}
export const controlClass = "min-h-10 rounded-md border border-[var(--portfolio-border)] bg-[var(--portfolio-card)] px-3 text-sm text-[var(--portfolio-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--portfolio-accent)]";

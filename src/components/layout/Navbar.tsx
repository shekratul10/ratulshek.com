import Link from "next/link";
import ThemeToggle from "./ThemeToggle";

const navigationItems = [
  { href: "/#about", label: "About" },
  { href: "/#projects", label: "Projects" },
  { href: "/#experience", label: "Experience" },
  { href: "/#contact", label: "Contact" },
  { href: "/dashboard", label: "Dashboard" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-20 border-b border-[var(--portfolio-border)] bg-[var(--portfolio-nav)] text-[var(--portfolio-text)] backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-x-6 gap-y-3 px-5 py-4 sm:px-8">
        <Link href="/" aria-label="Ratul Shek home" className="shrink-0 font-mono text-3xl font-bold tracking-tight sm:text-4xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--portfolio-accent)]"><span className="text-[var(--portfolio-accent)]">{"{"}</span><span className="sm:hidden">rs<span className="text-[var(--portfolio-accent)]">.</span></span><span className="hidden sm:inline">ratul<span className="text-[var(--portfolio-accent)]">.</span>shek</span><span className="text-[var(--portfolio-accent)]">{"}"}</span></Link>
        <div className="flex min-w-0 flex-1 items-center justify-end gap-3 sm:gap-6"><nav aria-label="Primary" className="min-w-0 overflow-x-auto">
          <ul className="flex w-max items-center gap-5 sm:gap-7">
            {navigationItems.map((item) => <li key={item.href}><a href={item.href} className="text-xs text-[var(--portfolio-muted)] transition-colors hover:text-[var(--portfolio-strong)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--portfolio-accent)] sm:text-sm">{item.label}</a></li>)}
          </ul>
        </nav><ThemeToggle /></div>
      </div>
    </header>
  );
}


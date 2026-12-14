export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden border-b border-[var(--portfolio-border)] py-20 sm:py-28 lg:py-36">
      <div aria-hidden="true" className="hero-grid pointer-events-none absolute inset-y-0 right-0 w-2/3 opacity-40" />
      <div className="relative max-w-4xl">
        <p className="section-label"><span className="mr-2 inline-block h-2 w-2 rounded-full bg-[var(--portfolio-accent)]" />LONDON, UK <span className="mx-2 text-[var(--portfolio-subtle)]">/</span> SOFTWARE ENGINEER</p>
        <h1 className="mt-8 text-5xl font-semibold leading-[1.05] tracking-[-0.055em] text-[var(--portfolio-strong)] sm:text-7xl lg:text-[5.6rem]">Building systems<br /><span className="text-[var(--portfolio-accent)]">that make sense.</span></h1>
        <p className="mt-7 max-w-2xl text-base leading-8 text-[var(--portfolio-muted)] sm:text-lg">Hi, I&apos;m Ratul. I build backend systems, data platforms and AI applications—turning interesting ideas into reliable software.</p>
        <div className="mt-9 flex flex-wrap items-center gap-4">
          <a href="#projects" className="inline-flex min-h-12 items-center gap-6 rounded-md bg-[var(--portfolio-cta-bg)] px-5 text-sm font-semibold text-[#0a1712] transition-colors hover:bg-[var(--portfolio-accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--portfolio-accent)]">Explore my work <span aria-hidden="true">↗</span></a>
          <a href="#contact" className="inline-flex min-h-12 items-center px-2 text-sm text-[var(--portfolio-strong)] hover:text-[var(--portfolio-accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--portfolio-accent)]">Get in touch <span aria-hidden="true" className="ml-2">→</span></a>
        </div>
      </div>
      <p className="relative mt-20 font-mono text-xs tracking-wide text-[var(--portfolio-secondary)] sm:mt-28">01 / PORTFOLIO <span className="mx-3 text-[var(--portfolio-subtle)]">—</span> SOFTWARE · SYSTEMS · AI</p>
    </section>
  );
}

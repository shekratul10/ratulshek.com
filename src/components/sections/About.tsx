export default function About() {
  return (
    <section id="about" className="section-shell grid gap-8 border-b border-[var(--portfolio-border)] md:grid-cols-[1fr_2fr] md:gap-16">
      <div><p className="section-label">01 / ABOUT</p><h2 className="section-heading">A little about me.</h2></div>
      <div className="max-w-2xl space-y-5 text-base leading-8 text-[var(--portfolio-muted)] sm:text-lg">
        <p>I&apos;m a London-based software engineer interested in the details that make software useful and dependable—from the infrastructure underneath to the experience on top.</p>
        <p>At Lloyds Banking Group, I work on AI-powered applications and have helped build cloud infrastructure and developer tooling. I studied Computer Engineering at Imperial College London.</p>
        <div className="flex flex-wrap gap-2 pt-2 font-mono text-xs text-[var(--portfolio-accent)]"><span className="tag">BACKEND SYSTEMS</span><span className="tag">AI APPLICATIONS</span><span className="tag">CLOUD INFRASTRUCTURE</span></div>
      </div>
    </section>
  );
}

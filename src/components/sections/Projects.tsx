const projects = [
  { number: "01", category: "AI / BACKEND", title: "Market Research Agent", description: "An evidence-grounded research workflow that turns scattered sources into cited findings, opportunity scores and validation plans.", detail: "Structured LLM outputs, citation validation and a FastAPI job system with persistent state.", tags: ["Python", "FastAPI", "SQLite", "LangChain"], href: "https://github.com/shekratul10/Agents", link: "View on GitHub" },
  { number: "02", category: "AI / RETRIEVAL", title: "AI Documentation Assistant", description: "A retrieval-augmented assistant for asking questions of documentation and generating grounded answers.", detail: "A complete pipeline from document chunking and embeddings to vector search and typed API endpoints.", tags: ["Python", "RAG", "ChromaDB", "FastAPI"], href: "https://github.com/shekratul10/AI-Document-Assistant", link: "View on GitHub" },
  { number: "03", category: "DATA / INFRASTRUCTURE", title: "Market Data Platform", description: "A quantitative research platform for collecting and working with historical market data.", detail: "Built around reliable ingestion, auditable data and reproducible research pipelines.", tags: ["Python", "SQL", "AWS", "FastAPI"] },
  { number: "04", category: "PERSONAL TOOL", title: "Treadmill Steps", description: "A small calculator for estimating steps from walking speed, time and height.", detail: "A quick, useful experiment built right into this site.", tags: ["TypeScript", "React", "Next.js"], href: "/steps", link: "Open calculator" },
];

export default function Projects() {
  return (
    <section id="projects" className="section-shell border-b border-[var(--portfolio-border)]">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4"><div><p className="section-label">02 / SELECTED WORK</p><h2 className="section-heading">Things I&apos;ve built.</h2></div><a href="https://github.com/shekratul10" target="_blank" rel="noreferrer" className="text-sm text-[var(--portfolio-muted)] hover:text-[var(--portfolio-accent)]">More on GitHub ↗</a></div>
      <div className="grid gap-4 md:grid-cols-2">{projects.map((project) => (
        <article key={project.number} className="project-card flex min-h-[280px] flex-col rounded-lg border border-[var(--portfolio-border)] bg-[var(--portfolio-card)] p-6 sm:p-7">
          <div className="flex items-center justify-between font-mono text-xs tracking-wider text-[var(--portfolio-secondary)]"><span>{project.category}</span><span>{project.number} / 04</span></div>
          <h3 className="mt-9 text-xl font-semibold tracking-tight text-[var(--portfolio-strong)]">{project.title}</h3>
          <p className="mt-3 text-sm leading-6 text-[var(--portfolio-muted)]">{project.description}</p><p className="mt-2 text-sm leading-6 text-[var(--portfolio-secondary)]">{project.detail}</p>
          <div className="mt-auto pt-6"><div className="flex flex-wrap gap-2">{project.tags.map((tag) => <span key={tag} className="tag font-mono text-[11px] text-[var(--portfolio-secondary)]">{tag}</span>)}</div>{project.href && <a href={project.href} className="mt-5 inline-block text-sm font-medium text-[var(--portfolio-accent)] hover:text-[var(--portfolio-strong)]" {...(project.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>{project.link} ↗</a>}</div>
        </article>
      ))}</div>
    </section>
  );
}

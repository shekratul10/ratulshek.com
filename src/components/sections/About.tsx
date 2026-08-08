export default function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="py-16 sm:py-24  border-t border-border"
    >
      <h2 id="about-heading" className=" text-2xl font-semibold tracking-tight sm:text-3xl">
        About
      </h2>
      <div className="mt-6 max-w-2xl space-y-4 text-lg leading-8 text-muted">
        <p>
          Based in London, I&apos;m a software engineer working professionally on
          software and AI-related engineering.
        </p>
        <p>
          I&apos;m particularly interested in backend systems, distributed systems,
          AI infrastructure, LLM applications, RAG systems, and the production
          engineering required to make intelligent systems reliable. I hold a degree
          in Computer Engineering from Imperial College London.
        </p>
      </div>
    </section>
  );
}

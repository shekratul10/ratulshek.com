export default function Hero() {
  return (
    <section
      id="top"
      className="flex min-h-[70svh] flex-col items-start justify-center gap-6 py-16 sm:py-24"
    >
      <h1 className="text-5xl font-semibold tracking-tight sm:text-6xl">
        Ratul Shek
      </h1>
      <p className="text-lg text-muted">Software Engineer</p>
      <p className="max-w-2xl text-lg leading-8 text-muted">
        I&apos;m a software engineer interested in backend systems, distributed
        systems, and AI infrastructure, the engineering required to turn models
        into reliable production software.
      </p>
      <a
        href="#projects"
        className="inline-flex h-10 items-center rounded-md bg-foreground px-4 text-sm font-medium text-background transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        View projects
      </a>
    </section>
  );
}

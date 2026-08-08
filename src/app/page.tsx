import Hero from "@/components/sections/Hero";

export default function Home() {
  return (
    <main id="main-content" className="mx-auto w-full max-w-6xl px-6 sm:px-8 lg:px-10">
      <Hero />
      <section id="about" aria-labelledby="about-heading" className="py-16 sm:py-24">
         <h2 id="about-heading">About</h2>
      </section>
      <section id="experience" aria-labelledby="experience-heading" className="py-16 sm:py-24">
         <h2 id="experience-heading">Experience</h2>
      </section>
      <section id="projects" aria-labelledby="projects-heading" className="py-16 sm:py-24">
         <h2 id="projects-heading">Projects</h2>
      </section>
      <section id="skills" aria-labelledby="skills-heading" className="py-16 sm:py-24">
         <h2 id="skills-heading">Skills</h2>
      </section>
      <section id="contact" aria-labelledby="contact-heading" className="py-16 sm:py-24">
         <h2 id="contact-heading">Contact</h2>
      </section>
    </main>
  );
}

import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import Experience from "@/components/sections/Experience";
import Hero from "@/components/sections/Hero";
import Projects from "@/components/sections/Projects";
import Skills from "@/components/sections/Skills";

export default function Home() {
  return <main id="main-content" className="portfolio flex-1 bg-[var(--portfolio-bg)] text-[var(--portfolio-text)]"><div className="mx-auto w-full max-w-6xl px-5 sm:px-8"><Hero /><About /><Projects /><Experience /><Skills /><Contact /><footer className="flex flex-wrap justify-between gap-3 border-t border-[var(--portfolio-border)] py-6 font-mono text-xs text-[var(--portfolio-secondary)]"><span>© {new Date().getFullYear()} Ratul Shek</span><a href="#top" className="hover:text-[var(--portfolio-accent)]">Back to top ↑</a></footer></div></main>;
}

import { SkillGroup } from "@/types/portfolio";

export const skillGroups: readonly SkillGroup[] = [
  {
    name: "Languages",
    items: ["Python", "C++", "TypeScript", "SQL"],
  },
  {
    name: "AI / ML",
    items: [
      "LLM applications",
      "RAG",
      "LangChain",
      "OpenAI API",
      "PyTorch",
      "Hugging Face",
      "Stable Diffusion",
      "Embeddings",
      "Vector databases",
    ],
  },
  {
    name: "Backend",
    items: ["FastAPI", "Flask", "REST APIs", "Pydantic"],
  },
  {
    name: "Cloud / Infrastructure",
    items: ["GCP", "Terraform", "Docker", "Harness", "Backstage"],
  },
  {
    name: "Data / Storage",
    items: ["SQLite", "ChromaDB", "Supabase"],
  },
  {
    name: "Engineering",
    items: ["Git", "GitHub", "GitHub Actions", "CI/CD", "Linux", "pytest"],
  },
];

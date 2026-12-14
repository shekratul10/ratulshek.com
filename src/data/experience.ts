import type { ExperienceEntry } from "@/types/portfolio";

export const experience: readonly ExperienceEntry[] = [
  {
    company: "Lloyds Banking Group",
    role: "Software Engineer",
    dates: "Sep. 2025 - Present",
    location: "London, UK",
    focusAreas: [
      {
        title: "AI Engineering",
        description:
          "Building and shipping LLM-powered data applications used across Lloyds' Finance Platform, integrating Gemini and Claude through an internal enterprise LLM platform.",
        highlights: [
          "Own features across the full software development lifecycle, from backend development and testing through deployment and production release.",
          "Develop Python backend services and APIs using FastAPI and Flask, alongside interactive data applications and UIs using Plotly.",
          "Design AI functionality for a production financial-services environment, working to enterprise security, reliability, and engineering standards.",
        ],
        technologies: ["Python", "FastAPI", "Flask", "Plotly", "Gemini", "Claude"],
      },
      {
        title: "Platform & DevOps Engineering",
        highlights: [
          "Provisioned GCP infrastructure with Terraform as part of Lloyds' migration to its next-generation GCP platform.",
          "Worked with an internal developer platform built on Spotify's Backstage, supporting reusable infrastructure and developer self-service workflows.",
          "Built Harness CI/CD pipelines to automate container image builds and deployments to Google Artifact Registry.",
        ],
        technologies: ["GCP", "Terraform", "Backstage", "Harness", "Google Artifact Registry"],
      },
    ],
  },
  {
    company: "Cirrus Logic",
    role: "Software Engineer",
    dates: "Apr. 2024 - Sep. 2024",
    location: "London, UK",
    focusAreas: [
      {
        description:
          "Built a proof-of-concept migration from Jenkins and Gerrit to GitHub and GitHub Actions, designing CI/CD workflows around existing Python testing frameworks.",
        highlights: [
          "Developed reusable GitHub Actions tooling for test-result processing and automated email reporting.",
          "Contributed to a Python-based GUI test automation framework for the SoundClear Studio application.",
          "Designed and implemented six functional regression tests using Python and Squish.",
        ],
        technologies: ["Python", "GitHub Actions", "Jenkins", "Gerrit", "Squish"],
      },
    ],
  },
  {
    company: "Venue (Startup)",
    role: "Software Engineer",
    dates: "Jun. 2023 - Sep. 2023",
    location: "Remote",
    focusAreas: [
      {
        description:
          "Developed features for a pre-release mobile application using Flutter and Supabase.",
        highlights: [
          "Refactored 10 UI pages around an MVC architecture and GetX state management, reducing application size by approximately 25%.",
          "Designed Supabase database tables and integrated RPC functions between the application and backend.",
        ],
        technologies: ["Flutter", "Supabase", "GetX"],
      },
    ],
  },
];

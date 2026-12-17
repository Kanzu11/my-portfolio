import { projects } from "../data/portfolio";

export interface RagDocument {
  id: string;
  name: string;
  content: string;
}

const repoDocModules = import.meta.glob("./docs/*.{md,txt}", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

function buildPortfolioProjectsDoc(): RagDocument {
  const sections = projects.map((p) => {
    const links = [p.live ? `Live: ${p.live}` : "", p.bot ? `Bot: ${p.bot}` : "", p.code ? `GitHub: ${p.code}` : ""]
      .filter(Boolean)
      .join(" | ");
    return [
      `## ${p.title} (${p.category} · ${p.year})`,
      p.summary,
      p.outcome,
      `Stack: ${p.stack.join(", ")}.`,
      links,
      ...p.highlights,
    ]
      .filter(Boolean)
      .join("\n");
  });

  return {
    id: "repo:Portfolio_Projects.md",
    name: "Portfolio_Projects.md",
    content: `# Portfolio Projects\n\n${sections.join("\n\n")}`,
  };
}

export function loadRepoDocuments(): RagDocument[] {
  const docs = Object.entries(repoDocModules)
    .map(([filePath, raw]) => {
      const name = filePath.split("/").pop() ?? "document.md";
      const content = typeof raw === "string" ? raw.trim() : "";
      return {
        id: `repo:${name}`,
        name,
        content,
      };
    })
    .filter((doc) => doc.content.length > 0);

  docs.push(buildPortfolioProjectsDoc());
  return docs;
}

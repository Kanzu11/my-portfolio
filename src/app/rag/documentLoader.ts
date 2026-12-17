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

export function loadRepoDocuments(): RagDocument[] {
  return Object.entries(repoDocModules)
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
}

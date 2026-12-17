export interface RagDocument {
  id: string;
  name: string;
  content: string;
  sourceType: "repo" | "upload";
  enabled: boolean;
  uploadedAt?: number;
  sizeBytes: number;
}

const STORAGE_KEY = "kanzedin_rag_docs_v1";

// Automatically bundle any .md or .txt files dropped into src/app/rag/docs/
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
        sourceType: "repo" as const,
        enabled: true,
        sizeBytes: new Blob([content]).size,
      };
    })
    .filter((doc) => doc.content.length > 0);
}

export function loadStoredUploads(): RagDocument[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (d): d is RagDocument =>
          Boolean(d) &&
          typeof d.id === "string" &&
          typeof d.name === "string" &&
          typeof d.content === "string"
      )
      .map((d) => ({
        ...d,
        sourceType: "upload" as const,
        enabled: d.enabled !== false,
      }));
  } catch {
    return [];
  }
}

export function saveStoredUploads(docs: RagDocument[]): boolean {
  if (typeof window === "undefined") return false;
  try {
    const uploadsOnly = docs.filter((d) => d.sourceType === "upload");
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(uploadsOnly));
    return true;
  } catch {
    return false;
  }
}

/**
 * Extracts readable text from uploaded .pdf, .md, .txt, .json, or .csv files.
 * Lazily loads pdfjs-dist only when a PDF is uploaded so the initial site bundle stays light.
 */
export async function extractTextFromFile(file: File): Promise<string> {
  const lower = file.name.toLowerCase();
  const isPdf = lower.endsWith(".pdf") || file.type === "application/pdf";

  if (!isPdf) {
    const text = (await file.text()).trim();
    if (!text) {
      throw new Error(`"${file.name}" appears to be empty.`);
    }
    return text;
  }

  const [pdfjs, workerMod] = await Promise.all([
    import("pdfjs-dist"),
    import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
  ]);

  pdfjs.GlobalWorkerOptions.workerSrc = workerMod.default;

  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;

  const pages: string[] = [];
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();
    let lineBuffer = "";
    let lastY: number | null = null;
    const lines: string[] = [];

    for (const item of textContent.items) {
      if (!("str" in item)) continue;
      const str = item.str;
      const y = Array.isArray(item.transform) ? item.transform[5] : null;

      if (lastY !== null && y !== null && Math.abs(y - lastY) > 5) {
        if (lineBuffer.trim()) lines.push(lineBuffer.trim());
        lineBuffer = str;
      } else {
        lineBuffer += (lineBuffer && str && !lineBuffer.endsWith(" ") && !str.startsWith(" ") ? " " : "") + str;
      }
      if (y !== null) lastY = y;
    }
    if (lineBuffer.trim()) lines.push(lineBuffer.trim());

    if (lines.length > 0) {
      pages.push(`## Page ${pageNum}\n${lines.join("\n")}`);
    }
  }

  const extracted = pages.join("\n\n").trim();
  if (!extracted) {
    throw new Error(
      `"${file.name}" has no selectable text (it may be a scanned image PDF). Export a text-based PDF or upload .md / .txt.`
    );
  }
  return extracted;
}

import "server-only";
import { PDFParse } from "pdf-parse";
import { pdfFileSchema } from "./schemas";

export class ResumePdfError extends Error {
  override name = "ResumePdfError";
}

export async function parseResumePdf(file: File): Promise<string> {
  const validation = pdfFileSchema.safeParse(file);
  if (!validation.success) {
    throw new ResumePdfError("Choose a nonempty PDF up to 5 MiB with a valid filename.");
  }

  try {
    const data = new Uint8Array(await file.arrayBuffer());
    if (new TextDecoder().decode(data.subarray(0, 5)) !== "%PDF-") {
      throw new ResumePdfError("Invalid PDF header.");
    }

    const parser = new PDFParse({ data });
    try {
      const { total } = await parser.getInfo();
      if (total > 10) throw new ResumePdfError("Use a resume of at most 10 pages.");

      const { pages } = await parser.getText();
      const text = pages.map(page => page.text).join("\n")
        .replace(/\0/g, "").trim();
      if (!text) throw new ResumePdfError("Use a PDF with selectable text.");
      if (text.length > 50_000) throw new ResumePdfError("Resume exceeds 50,000 characters.");
      return text;
    } finally {
      await parser.destroy();
    }
  } catch (cause) {
    if (cause instanceof ResumePdfError) throw cause;
    throw new ResumePdfError("Could not read the PDF. Check for damage or password protection.", { cause });
  }
}

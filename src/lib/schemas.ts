import { z } from "zod";

export const MAX_PDF_BYTES = 5 * 1024 * 1024;

export const languageSchema = z.enum(["en", "th"]);

const hasNoNullByte = (value: string) => !value.includes("\0");

export const interviewInputSchema = z.strictObject({
  analysisId: z.uuid(),
  message: z.string().trim().min(1).max(5000).refine(hasNoNullByte),
});

export const pdfFileSchema = z.file().min(1).max(MAX_PDF_BYTES)
  .mime("application/pdf")
  .refine(file => hasNoNullByte(file.name) && file.name.length <= 255 && /\.pdf$/i.test(file.name),
    "Choose a PDF with a filename of at most 255 characters.");

export const uploadSchema = z.strictObject({
  resume: pdfFileSchema,
  jobTitle: z.string().trim().min(1).max(160).refine(hasNoNullByte),
  jobDescription: z.string().trim().min(50).max(20_000).refine(hasNoNullByte),
  language: languageSchema,
});

const keyword = z.string().trim().min(1).max(100);
const bullet = z.string().trim().min(1).max(800);

export const resumeAnalysisSchema = z.strictObject({
  score: z.number().int().min(0).max(100),
  summary: z.string().trim().min(1).max(1500),
  matchedKeywords: z.array(keyword).max(50),
  missingKeywords: z.array(keyword).max(50),
  rewrites: z.array(z.strictObject({
    before: bullet.describe("Verbatim bullet from the resume"),
    after: bullet.describe("Improve clarity without inventing facts or metrics"),
  })).max(10),
});

export type UploadInput = z.infer<typeof uploadSchema>;
export type ResumeAnalysisResult = z.infer<typeof resumeAnalysisSchema>;
export type BulletRewrite = ResumeAnalysisResult["rewrites"][number];

import { z } from "zod";
import { db } from "@/lib/db";
import { getBrowserSession, isSameOriginRequest, jsonResponse } from "@/lib/browser-session";
import { resumeAnalysisSchema } from "@/lib/schemas";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: RouteContext) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) {
    return jsonResponse({ error: "Analysis not found." }, 404);
  }

  try {
    const session = await getBrowserSession(request);
    const analysis = await db.resumeAnalysis.findFirst({
      where: { id, browserSessionId: session.id },
      select: {
        id: true,
        jobTitle: true,
        fileName: true,
        jobDescription: true,
        result: true,
        createdAt: true,
      },
    });
    if (!analysis) return jsonResponse({ error: "Analysis not found." }, 404, session.cookie);
    const result = resumeAnalysisSchema.safeParse(analysis.result);
    if (!result.success) return jsonResponse({ error: "Saved analysis has invalid data." }, 500, session.cookie);
    return jsonResponse({ analysis: { ...analysis, result: result.data } }, 200, session.cookie);
  } catch {
    return jsonResponse({ error: "Database is unavailable. Start PostgreSQL and apply migrations." }, 503);
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  if (!isSameOriginRequest(request)) {
    return jsonResponse({ error: "Request origin could not be verified." }, 403);
  }

  const { id } = await params;
  if (!z.uuid().safeParse(id).success) {
    return jsonResponse({ error: "Analysis not found." }, 404);
  }

  try {
    const session = await getBrowserSession(request);
    const deleted = await db.resumeAnalysis.deleteMany({
      where: { id, browserSessionId: session.id },
    });
    if (deleted.count === 0) return jsonResponse({ error: "Analysis not found." }, 404, session.cookie);
    return jsonResponse({ deleted: true }, 200, session.cookie);
  } catch {
    return jsonResponse({ error: "Could not delete this analysis." }, 503);
  }
}

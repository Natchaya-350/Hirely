import { z } from "zod";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth";
import { isSameOriginRequest, jsonResponse } from "@/lib/browser-session";
import { resumeAnalysisSchema } from "@/lib/schemas";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: RouteContext) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) {
    return jsonResponse({ error: "Analysis not found." }, 404);
  }

  try {
    const user = await getAuthUser(request);
    if (!user) return jsonResponse({ error: "Sign in to view this analysis." }, 401);
    const analysis = await db.resumeAnalysis.findFirst({
      where: { id, userId: user.id },
      select: {
        id: true,
        jobTitle: true,
        fileName: true,
        jobDescription: true,
        result: true,
        createdAt: true,
      },
    });
    if (!analysis) return jsonResponse({ error: "Analysis not found." }, 404);
    const result = resumeAnalysisSchema.safeParse(analysis.result);
    if (!result.success) return jsonResponse({ error: "Saved analysis has invalid data." }, 500);
    return jsonResponse({ analysis: { ...analysis, result: result.data } });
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
    const user = await getAuthUser(request);
    if (!user) return jsonResponse({ error: "Sign in to delete this analysis." }, 401);
    const deleted = await db.resumeAnalysis.deleteMany({
      where: { id, userId: user.id },
    });
    if (deleted.count === 0) return jsonResponse({ error: "Analysis not found." }, 404);
    return jsonResponse({ deleted: true });
  } catch {
    return jsonResponse({ error: "Could not delete this analysis." }, 503);
  }
}

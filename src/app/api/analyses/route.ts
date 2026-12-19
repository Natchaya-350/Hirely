import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth";
import { isSameOriginRequest, jsonResponse } from "@/lib/browser-session";
import { resumeAnalysisSchema } from "@/lib/schemas";

export async function GET(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) return jsonResponse({ error: "Sign in to view your analysis history." }, 401);
    const rows = await db.resumeAnalysis.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: { id: true, jobTitle: true, fileName: true, result: true, createdAt: true },
    });
    const analyses = rows.flatMap(row => {
      const parsed = resumeAnalysisSchema.safeParse(row.result);
      if (!parsed.success) return [];
      const result = parsed.data;
      return {
        id: row.id,
        title: row.jobTitle ?? row.fileName,
        fileName: row.fileName,
        score: result.score,
        summary: result.summary,
        createdAt: row.createdAt,
      };
    });
    return jsonResponse({ analyses });
  } catch {
    return jsonResponse({ error: "Database is unavailable. Start PostgreSQL and apply migrations." }, 503);
  }
}

export async function DELETE(request: Request) {
  if (!isSameOriginRequest(request)) {
    return jsonResponse({ error: "Request origin could not be verified." }, 403);
  }

  try {
    const user = await getAuthUser(request);
    if (!user) return jsonResponse({ error: "Sign in to manage your analysis history." }, 401);
    await db.resumeAnalysis.deleteMany({ where: { userId: user.id } });
    return jsonResponse({ deleted: true });
  } catch {
    return jsonResponse({ error: "Could not delete your analysis history." }, 503);
  }
}

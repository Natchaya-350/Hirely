import { db } from "@/lib/db";
import { getBrowserSession, isSameOriginRequest, jsonResponse } from "@/lib/browser-session";
import { resumeAnalysisSchema } from "@/lib/schemas";

export async function GET(request: Request) {
  try {
    const session = await getBrowserSession(request);
    const rows = await db.resumeAnalysis.findMany({
      where: { browserSessionId: session.id },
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
    return jsonResponse({ analyses }, 200, session.cookie);
  } catch {
    return jsonResponse({ error: "Database is unavailable. Start PostgreSQL and apply migrations." }, 503);
  }
}

export async function DELETE(request: Request) {
  if (!isSameOriginRequest(request)) {
    return jsonResponse({ error: "Request origin could not be verified." }, 403);
  }

  try {
    const session = await getBrowserSession(request);
    await db.resumeAnalysis.deleteMany({ where: { browserSessionId: session.id } });
    return jsonResponse({ deleted: true }, 200, session.cookie);
  } catch {
    return jsonResponse({ error: "Could not delete this browser's analysis history." }, 503);
  }
}

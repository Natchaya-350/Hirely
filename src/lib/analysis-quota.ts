import "server-only";

import { db } from "@/lib/db";

const DAILY_ANALYSIS_LIMIT = 5;

export async function consumeDailyAnalysisAllowance(sessionId: string) {
  const [usage] = await db.$queryRaw<Array<{ count: number }>>`
    INSERT INTO "BrowserAnalysisQuota" ("sessionId", "day", "count")
    VALUES (${sessionId}::uuid, CURRENT_DATE, 1)
    ON CONFLICT ("sessionId")
    DO UPDATE SET
      "count" = CASE
        WHEN "BrowserAnalysisQuota"."day" = CURRENT_DATE
          THEN "BrowserAnalysisQuota"."count" + 1
        ELSE 1
      END,
      "day" = CURRENT_DATE
    RETURNING "count"
  `;

  return usage.count <= DAILY_ANALYSIS_LIMIT;
}

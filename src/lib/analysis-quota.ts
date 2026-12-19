import "server-only";

import { db } from "@/lib/db";

const DAILY_ANALYSIS_LIMIT = 5;

export async function consumeDailyAnalysisAllowance(userId: string) {
  const [usage] = await db.$queryRaw<Array<{ count: number }>>`
    INSERT INTO "UserAnalysisQuota" ("userId", "day", "count")
    VALUES (${userId}::uuid, CURRENT_DATE, 1)
    ON CONFLICT ("userId")
    DO UPDATE SET
      "count" = CASE
        WHEN "UserAnalysisQuota"."day" = CURRENT_DATE
          THEN "UserAnalysisQuota"."count" + 1
        ELSE 1
      END,
      "day" = CURRENT_DATE
    RETURNING "count"
  `;

  return usage.count <= DAILY_ANALYSIS_LIMIT;
}

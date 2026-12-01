import "server-only";
import { count, desc, eq, sql } from "drizzle-orm";
import { db, referralSources, visitPurposes, visitors } from "@/db";
import { dayKey } from "@/lib/utils";

const TZ = "Asia/Jakarta";
const since = (unit: "day" | "week" | "month") =>
  sql.raw(`(date_trunc('${unit}', now() at time zone '${TZ}') at time zone '${TZ}')`);

export async function getDashboardData() {
  const [[totals], daily, byPurpose, byReferral, recent] = await Promise.all([
    db
      .select({
        total: count(),
        today: sql<number>`count(*) filter (where ${visitors.visitedAt} >= ${since("day")})`.mapWith(Number),
        week: sql<number>`count(*) filter (where ${visitors.visitedAt} >= ${since("week")})`.mapWith(Number),
        month: sql<number>`count(*) filter (where ${visitors.visitedAt} >= ${since("month")})`.mapWith(Number),
      })
      .from(visitors),
    db
      .select({
        day: sql<string>`to_char(${visitors.visitedAt} at time zone ${TZ}, 'YYYY-MM-DD')`,
        n: count(),
      })
      .from(visitors)
      .where(sql`${visitors.visitedAt} >= now() - interval '30 days'`)
      .groupBy(sql`1`),
    db
      .select({ label: visitPurposes.name, n: count() })
      .from(visitors)
      .innerJoin(visitPurposes, eq(visitors.visitPurposeId, visitPurposes.id))
      .groupBy(visitPurposes.name)
      .orderBy(desc(count())),
    db
      .select({ label: referralSources.name, n: count() })
      .from(visitors)
      .innerJoin(referralSources, eq(visitors.referralSourceId, referralSources.id))
      .groupBy(referralSources.name)
      .orderBy(desc(count())),
    db
      .select({ id: visitors.id, name: visitors.name, origin: visitors.origin, visitedAt: visitors.visitedAt })
      .from(visitors)
      .orderBy(desc(visitors.visitedAt))
      .limit(8),
  ]);

  const map = new Map(daily.map((d) => [d.day, d.n]));
  const series = Array.from({ length: 30 }, (_, i) => {
    const key = dayKey(new Date(Date.now() - (29 - i) * 86400_000));
    return { day: key, n: map.get(key) ?? 0 };
  });

  return { totals, series, byPurpose, byReferral, recent };
}

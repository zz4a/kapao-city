import "server-only";
import { db } from "@/db";
import { visitors, visitPurposes, referralSources } from "@/db/schema";
import { count, desc, eq, gte, sql } from "drizzle-orm";

export interface DistributionItem {
  label: string;
  count: number;
  percentage: number;
}

export interface DailyTrendItem {
  date: string;
  label: string;
  count: number;
}

export interface DashboardAnalyticsData {
  totalVisitors: number;
  todayVisitors: number;
  weekVisitors: number;
  monthVisitors: number;
  dailyTrend: DailyTrendItem[];
  purposeDistribution: DistributionItem[];
  referralDistribution: DistributionItem[];
  recentVisitors: {
    id: string;
    name: string;
    origin: string;
    purposeName: string;
    referralName: string;
    visitedAt: Date;
  }[];
}

export async function getDashboardAnalytics(): Promise<DashboardAnalyticsData> {
  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);

  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - 7);
  startOfWeek.setHours(0, 0, 0, 0);

  const startOfMonth = new Date(now);
  startOfMonth.setDate(now.getDate() - 30);
  startOfMonth.setHours(0, 0, 0, 0);

  const fourteenDaysAgo = new Date(now);
  fourteenDaysAgo.setDate(now.getDate() - 13);
  fourteenDaysAgo.setHours(0, 0, 0, 0);

  const [
    [{ totalVisitors }],
    [{ todayVisitors }],
    [{ weekVisitors }],
    [{ monthVisitors }],
    purposeRows,
    referralRows,
    recentRows,
    trendRows,
  ] = await Promise.all([
    db.select({ totalVisitors: count() }).from(visitors),
    db
      .select({ todayVisitors: count() })
      .from(visitors)
      .where(gte(visitors.visitedAt, startOfToday)),
    db
      .select({ weekVisitors: count() })
      .from(visitors)
      .where(gte(visitors.visitedAt, startOfWeek)),
    db
      .select({ monthVisitors: count() })
      .from(visitors)
      .where(gte(visitors.visitedAt, startOfMonth)),
    db
      .select({
        label: visitPurposes.name,
        count: count(),
      })
      .from(visitors)
      .innerJoin(visitPurposes, eq(visitors.visitPurposeId, visitPurposes.id))
      .groupBy(visitPurposes.name)
      .orderBy(desc(count())),
    db
      .select({
        label: referralSources.name,
        count: count(),
      })
      .from(visitors)
      .innerJoin(referralSources, eq(visitors.referralSourceId, referralSources.id))
      .groupBy(referralSources.name)
      .orderBy(desc(count())),
    db
      .select({
        id: visitors.id,
        name: visitors.name,
        origin: visitors.origin,
        purposeName: visitPurposes.name,
        referralName: referralSources.name,
        visitedAt: visitors.visitedAt,
      })
      .from(visitors)
      .innerJoin(visitPurposes, eq(visitors.visitPurposeId, visitPurposes.id))
      .innerJoin(referralSources, eq(visitors.referralSourceId, referralSources.id))
      .orderBy(desc(visitors.visitedAt))
      .limit(6),
    db
      .select({
        day: sql<string>`to_char(date_trunc('day', ${visitors.visitedAt} AT TIME ZONE 'Asia/Jakarta'), 'YYYY-MM-DD')`,
        count: count(),
      })
      .from(visitors)
      .where(gte(visitors.visitedAt, fourteenDaysAgo))
      .groupBy(sql`date_trunc('day', ${visitors.visitedAt} AT TIME ZONE 'Asia/Jakarta')`),
  ]);

  const trendMap = new Map<string, number>();
  for (const r of trendRows) {
    trendMap.set(r.day, r.count);
  }

  const dailyTrend: DailyTrendItem[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const isoDate = d.toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
    const shortLabel = new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      timeZone: "Asia/Jakarta",
    }).format(d);

    dailyTrend.push({
      date: isoDate,
      label: shortLabel,
      count: trendMap.get(isoDate) ?? 0,
    });
  }

  const totalSafe = Math.max(1, totalVisitors);

  const purposeDistribution: DistributionItem[] = purposeRows.map((row) => ({
    label: row.label,
    count: row.count,
    percentage: totalVisitors > 0 ? Math.round((row.count / totalSafe) * 100) : 0,
  }));

  const referralDistribution: DistributionItem[] = referralRows.map((row) => ({
    label: row.label,
    count: row.count,
    percentage: totalVisitors > 0 ? Math.round((row.count / totalSafe) * 100) : 0,
  }));

  return {
    totalVisitors,
    todayVisitors,
    weekVisitors,
    monthVisitors,
    dailyTrend,
    purposeDistribution,
    referralDistribution,
    recentVisitors: recentRows,
  };
}

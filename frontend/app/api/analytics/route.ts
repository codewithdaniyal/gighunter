import { NextRequest, NextResponse } from 'next/server';
import { getAllApplications } from '@/lib/json-storage';
import { Application, AnalyticsData, Status, Platform } from '@/lib/types';

// GET /api/analytics - Get analytics statistics
export async function GET() {
  try {
    const applications = getAllApplications();

    // Calculate total
    const total = applications.length;

    // Calculate by status
    const byStatus: Record<Status, number> = {
      Applied: 0,
      Screening: 0,
      Interview: 0,
      Offer: 0,
      Accepted: 0,
      Rejected: 0,
    };

    // Calculate by platform
    const byPlatform: Record<Platform, number> = {
      LinkedIn: 0,
      Upwork: 0,
      Fiverr: 0,
      Indeed: 0,
      Direct: 0,
      Other: 0,
    };

    // Collect all salary values
    const salaries: number[] = [];

    // Calculate platform success rates
    const platformStats: Record<Platform, { total: number; interviews: number; offers: number }> = {
      LinkedIn: { total: 0, interviews: 0, offers: 0 },
      Upwork: { total: 0, interviews: 0, offers: 0 },
      Fiverr: { total: 0, interviews: 0, offers: 0 },
      Indeed: { total: 0, interviews: 0, offers: 0 },
      Direct: { total: 0, interviews: 0, offers: 0 },
      Other: { total: 0, interviews: 0, offers: 0 },
    };

    applications.forEach((app) => {
      // Count by status
      byStatus[app.status]++;

      // Count by platform
      byPlatform[app.platform]++;

      // Collect salaries
      if (app.salary_min) salaries.push(app.salary_min);
      if (app.salary_max) salaries.push(app.salary_max);

      // Platform success rates
      const stats = platformStats[app.platform];
      stats.total++;
      if (
        app.status === 'Interview' ||
        app.status === 'Offer' ||
        app.status === 'Accepted'
      ) {
        stats.interviews++;
      }
      if (app.status === 'Offer' || app.status === 'Accepted') {
        stats.offers++;
      }
    });

    // Calculate salary statistics
    const salaryStats = {
      avg: salaries.length > 0 ? salaries.reduce((a, b) => a + b, 0) / salaries.length : 0,
      min: salaries.length > 0 ? Math.min(...salaries) : 0,
      max: salaries.length > 0 ? Math.max(...salaries) : 0,
      count: salaries.length,
    };

    // Calculate platform success rates
    const platformSuccessRates: Record<
      string,
      { total: number; interview_rate: number; offer_rate: number }
    > = {};

    Object.entries(platformStats).forEach(([platform, stats]) => {
      if (stats.total > 0) {
        platformSuccessRates[platform] = {
          total: stats.total,
          interview_rate: (stats.interviews / stats.total) * 100,
          offer_rate: (stats.offers / stats.total) * 100,
        };
      }
    });

    // Get recent applications (last 5, sorted by date_applied descending)
    const recentApplications = [...applications]
      .sort((a, b) => new Date(b.date_applied).getTime() - new Date(a.date_applied).getTime())
      .slice(0, 5);

    const analytics: AnalyticsData = {
      total,
      byStatus,
      byPlatform,
      salaryStats,
      platformSuccessRates,
      recentApplications,
    };

    return NextResponse.json(analytics);
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { getAllApplications } from '@/lib/json-storage';
import { Application, Status } from '@/lib/types';

// GET /api/dashboard - Get dashboard statistics
export async function GET() {
  try {
    const applications = getAllApplications();

    // Calculate basic stats
    const total = applications.length;

    // Count by status
    const statusCounts: Record<Status, number> = {
      Applied: 0,
      Screening: 0,
      Interview: 0,
      Offer: 0,
      Accepted: 0,
      Rejected: 0,
    };

    // Track follow-ups due
    const followUpsDue: Application[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    applications.forEach((app) => {
      statusCounts[app.status]++;

      // Check for follow-ups due today or in the past
      if (app.follow_up_date) {
        const followUpDate = new Date(app.follow_up_date);
        followUpDate.setHours(0, 0, 0, 0);
        if (followUpDate <= today) {
          followUpsDue.push(app);
        }
      }
    });

    // Get recent applications (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentApplications = applications.filter((app) => {
      const appDate = new Date(app.date_applied);
      return appDate >= sevenDaysAgo;
    });

    // Get interviews and offers
    const interviews = applications.filter(
      (app) => app.status === 'Interview'
    ).length;
    const offers = applications.filter(
      (app) => app.status === 'Offer' || app.status === 'Accepted'
    ).length;

    // Calculate success rates
    const interviewRate = total > 0 ? (interviews / total) * 100 : 0;
    const offerRate = total > 0 ? (offers / total) * 100 : 0;

    return NextResponse.json({
      total,
      byStatus: statusCounts,
      followUpsDue,
      recentApplicationsCount: recentApplications.length,
      interviews,
      offers,
      interviewRate,
      offerRate,
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data' },
      { status: 500 }
    );
  }
}

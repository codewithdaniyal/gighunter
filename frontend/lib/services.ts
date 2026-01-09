import { getApplications } from "./json-storage"
import { DashboardData, Status, Platform } from "@/types"

export async function getDashboardData(): Promise<DashboardData> {
    const applications = await getApplications()

    // Calculate stats
    const total = applications.length
    const active = applications.filter(app =>
      !["Rejected", "Withdrawn", "Accepted"].includes(app.status)
    ).length

    const byStatus = applications.reduce((acc, app) => {
      acc[app.status] = (acc[app.status] || 0) + 1
      return acc
    }, {} as Record<Status, number>)

    const byPlatform = applications.reduce((acc, app) => {
      acc[app.platform] = (acc[app.platform] || 0) + 1
      return acc
    }, {} as Record<Platform, number>)

    let salarySum = 0
    let salaryCount = 0
    applications.forEach(app => {
      if (app.salary_min || app.salary_max) {
        const min = app.salary_min || app.salary_max || 0
        const max = app.salary_max || app.salary_min || 0
        const avg = (min + max) / 2
        salarySum += avg
        salaryCount++
      }
    })
    const avgSalary = salaryCount > 0 ? salarySum / salaryCount : 0

    const offers = applications.filter(app => ["Offer", "Accepted"].includes(app.status)).length
    const successRate = total > 0 ? (offers / total) * 100 : 0

    // Recent applications (sorted by created_at desc)
    const sortedApps = [...applications].sort((a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )

    // Upcoming follow ups (has follow_up_date and not past)
    const now = new Date()
    const upcomingFollowUps = applications
      .filter(app => app.follow_up_date)
      // We accept any future or today's follow up
      .filter(app => {
         const d = new Date(app.follow_up_date!);
         const today = new Date();
         today.setHours(0,0,0,0);
         return d >= today;
      })
      .sort((a, b) => new Date(a.follow_up_date!).getTime() - new Date(b.follow_up_date!).getTime())
      .slice(0, 5)

    // Time analytics - simple aggregation by month name from date_applied
    const months: Record<string, {applications: number, interviews: number, offers: number}> = {}

    applications.forEach(app => {
      try {
        if (!app.date_applied) return;
        const date = new Date(app.date_applied)
        const key = date.toLocaleString('default', { month: 'short' })

        if (!months[key]) {
             months[key] = { applications: 0, interviews: 0, offers: 0 }
        }

        months[key].applications++
        if (app.status === 'Interview') months[key].interviews++
        if (app.status === 'Offer' || app.status === 'Accepted') months[key].offers++
      } catch (e) {
          // invalid date
      }
    })

    const timeAnalyticsArray = Object.entries(months).map(([period, counts]) => ({
        period,
        ...counts
    }))
    // Sort logic for months could be added here if needed, but skipped for brevity

    return {
      stats: {
        total,
        active,
        avgSalary,
        successRate,
        byStatus,
        byPlatform,
      },
      recentApplications: sortedApps.slice(0, 5),
      timeAnalytics: timeAnalyticsArray,
      upcomingFollowUps,
    }
}

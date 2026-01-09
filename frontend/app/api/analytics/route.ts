import { NextResponse } from "next/server"
import { getApplications } from "@/lib/json-storage"
import { ApplicationStats, Status, Platform } from "@/types"

export async function GET() {
  try {
    const applications = await getApplications()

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
        // We assume salaries are roughly comparable (e.g. all yearly) for this simple calculation
        // In a real app we'd normalize by salary_type and currency
        salarySum += avg
        salaryCount++
      }
    })
    const avgSalary = salaryCount > 0 ? salarySum / salaryCount : 0

    const offers = applications.filter(app => ["Offer", "Accepted"].includes(app.status)).length
    const successRate = total > 0 ? (offers / total) * 100 : 0

    const stats: ApplicationStats = {
      total,
      active,
      avgSalary,
      successRate,
      byStatus,
      byPlatform
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error("Error generating analytics:", error)
    return NextResponse.json(
      { error: "Failed to generate analytics" },
      { status: 500 }
    )
  }
}

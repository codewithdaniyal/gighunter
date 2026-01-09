import { NextResponse } from "next/server"
import type { ApplicationStats } from "@/types"

// Mock database
const applications = [
  {
    id: "1",
    company: "Google",
    position: "Senior Software Engineer",
    platform: "LinkedIn",
    salary_min: 120000,
    salary_max: 180000,
    currency: "USD",
    status: "Interview",
    date_applied: "2025-01-01",
    follow_up_date: "2025-01-15",
    notes: "Had initial screening, awaiting technical interview",
    url: null,
    created_at: "2025-01-01T00:00:00Z",
    updated_at: "2025-01-05T00:00:00Z",
  },
]

export async function GET() {
  const stats: ApplicationStats = {
    total: applications.length,
    active: applications.filter((a) =>
      !["Rejected", "Withdrawn", "Accepted"].includes(a.status)
    ).length,
    avgSalary:
      applications.reduce((sum, a) => {
        if (a.salary_min) return sum + a.salary_min
        return sum
      }, 0) / applications.filter((a) => a.salary_min).length || 0,
    successRate: 25,
    byStatus: {
      Applied: 3,
      Screening: 2,
      Interview: 2,
      "Technical Test": 1,
      Offer: 1,
      Accepted: 0,
      Rejected: 2,
      Withdrawn: 0,
    },
    byPlatform: {
      LinkedIn: 6,
      Upwork: 1,
      Fiverr: 1,
      Indeed: 2,
      Direct: 1,
      Other: 0,
    },
  }

  return NextResponse.json(stats)
}

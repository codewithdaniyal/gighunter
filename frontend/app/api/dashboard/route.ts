import { NextResponse } from "next/server"
import { getDashboardData } from "@/lib/services"

export async function GET() {
  try {
    const dashboardData = await getDashboardData()
    return NextResponse.json(dashboardData)
  } catch (error) {
    console.error("Error generating dashboard data:", error)
    return NextResponse.json(
      { error: "Failed to generate dashboard data" },
      { status: 500 }
    )
  }
}

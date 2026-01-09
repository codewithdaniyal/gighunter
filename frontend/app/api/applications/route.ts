import { NextRequest, NextResponse } from "next/server"
import { getApplications, createApplication } from "@/lib/json-storage"
import { ApplicationFormData } from "@/types"

export async function GET() {
  try {
    const applications = await getApplications()
    return NextResponse.json(applications)
  } catch (error) {
    console.error("Error fetching applications:", error)
    return NextResponse.json(
      { error: "Failed to fetch applications" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate required fields (basic validation)
    if (!body.company || !body.position || !body.status || !body.date_applied) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    const newApplication = await createApplication(body as ApplicationFormData)

    return NextResponse.json(newApplication, { status: 201 })
  } catch (error) {
    console.error("Error creating application:", error)
    return NextResponse.json(
      { error: "Failed to create application" },
      { status: 500 }
    )
  }
}

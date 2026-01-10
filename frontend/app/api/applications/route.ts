import { NextRequest, NextResponse } from 'next/server';
import { getAllApplications, createApplication, searchApplications } from '@/lib/json-storage';
import { Application, ApplicationFormData } from '@/lib/types';

// GET /api/applications - Get all applications (with optional search)
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search');
    const status = searchParams.get('status');

    let applications = getAllApplications();

    // Filter by search query
    if (search) {
      applications = searchApplications(search);
    }

    // Filter by status
    if (status) {
      applications = applications.filter(app => app.status === status);
    }

    return NextResponse.json(applications);
  } catch (error) {
    console.error('Error fetching applications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch applications' },
      { status: 500 }
    );
  }
}

// POST /api/applications - Create a new application
export async function POST(request: NextRequest) {
  try {
    const body: ApplicationFormData = await request.json();

    // Validate required fields
    if (!body.company || !body.position || !body.platform || !body.date_applied) {
      return NextResponse.json(
        { error: 'Missing required fields: company, position, platform, date_applied' },
        { status: 400 }
      );
    }

    const newApplication = createApplication({
      company: body.company,
      position: body.position,
      platform: body.platform,
      date_applied: body.date_applied,
      salary_min: body.salary_min || null,
      salary_max: body.salary_max || null,
      currency: body.currency || 'USD',
      salary_type: body.salary_type,
      status: body.status || 'Applied',
      follow_up_date: body.follow_up_date || null,
      application_deadline: body.application_deadline || null,
      notes: body.notes || null,
      url: body.url || null,
      interview_prep: body.interview_prep || null,
      research_notes: body.research_notes || null,
      tags: body.tags || [],
    });

    return NextResponse.json(newApplication, { status: 201 });
  } catch (error) {
    console.error('Error creating application:', error);
    return NextResponse.json(
      { error: 'Failed to create application' },
      { status: 500 }
    );
  }
}

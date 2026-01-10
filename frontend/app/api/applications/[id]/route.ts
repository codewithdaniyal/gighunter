import { NextRequest, NextResponse } from 'next/server';
import { getApplicationById, updateApplication, deleteApplication } from '@/lib/json-storage';
import { ApplicationFormData } from '@/lib/types';

// GET /api/applications/[id] - Get a single application
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const application = getApplicationById(id);

    if (!application) {
      return NextResponse.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(application);
  } catch (error) {
    console.error('Error fetching application:', error);
    return NextResponse.json(
      { error: 'Failed to fetch application' },
      { status: 500 }
    );
  }
}

// PUT /api/applications/[id] - Update an application
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body: Partial<ApplicationFormData> = await request.json();

    // Check if application exists
    const existingApp = getApplicationById(id);
    if (!existingApp) {
      return NextResponse.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    const updatedApplication = updateApplication(id, {
      ...(body.company && { company: body.company }),
      ...(body.position && { position: body.position }),
      ...(body.platform && { platform: body.platform }),
      ...(body.date_applied && { date_applied: body.date_applied }),
      ...(body.salary_min !== undefined && { salary_min: body.salary_min }),
      ...(body.salary_max !== undefined && { salary_max: body.salary_max }),
      ...(body.currency && { currency: body.currency }),
      ...(body.salary_type && { salary_type: body.salary_type }),
      ...(body.status && { status: body.status }),
      ...(body.follow_up_date !== undefined && { follow_up_date: body.follow_up_date }),
      ...(body.application_deadline !== undefined && { application_deadline: body.application_deadline }),
      ...(body.notes !== undefined && { notes: body.notes }),
      ...(body.url !== undefined && { url: body.url }),
      ...(body.interview_prep !== undefined && { interview_prep: body.interview_prep }),
      ...(body.research_notes !== undefined && { research_notes: body.research_notes }),
      ...(body.tags && { tags: body.tags }),
    });

    return NextResponse.json(updatedApplication);
  } catch (error) {
    console.error('Error updating application:', error);
    return NextResponse.json(
      { error: 'Failed to update application' },
      { status: 500 }
    );
  }
}

// DELETE /api/applications/[id] - Delete an application
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check if application exists
    const existingApp = getApplicationById(id);
    if (!existingApp) {
      return NextResponse.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    const deleted = deleteApplication(id);

    if (!deleted) {
      return NextResponse.json(
        { error: 'Failed to delete application' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting application:', error);
    return NextResponse.json(
      { error: 'Failed to delete application' },
      { status: 500 }
    );
  }
}

import { NextResponse } from 'next/server';
import { MergeRequestDbService } from '../../../../../lib/services/merge-request-service';
import { MilestoneService } from '../../../../../lib/services/milestone-service';

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const milestone = await MilestoneService.findById(id);
    if (!milestone) {
      return NextResponse.json({ error: 'Milestone not found' }, { status: 404 });
    }

    const mergeRequests = await MergeRequestDbService.listByMilestone(id);
    return NextResponse.json({ mergeRequests, milestone });
  } catch (error) {
    console.error('Error listing merge requests:', error);
    return NextResponse.json({ error: 'Failed to list merge requests' }, { status: 500 });
  }
}

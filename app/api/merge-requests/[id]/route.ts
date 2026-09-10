import { NextRequest, NextResponse } from 'next/server';
import { MergeRequestDbService } from '../../../../lib/services/merge-request-service';
import { MilestoneService } from '../../../../lib/services/milestone-service';
import { processMergeRequestWithLlm } from '../../../../lib/services/mr-processing-service';

export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const mergeRequest = await MergeRequestDbService.findById(id);
    if (!mergeRequest) {
      return NextResponse.json({ error: 'Merge request not found' }, { status: 404 });
    }

    const milestone = await MilestoneService.findById(mergeRequest.milestoneId);
    return NextResponse.json({
      mergeRequest,
      milestoneTitle: milestone?.title ?? null,
    });
  } catch (error) {
    console.error('Error fetching merge request:', error);
    return NextResponse.json({ error: 'Failed to fetch merge request' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const existing = await MergeRequestDbService.findById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Merge request not found' }, { status: 404 });
    }

    if (typeof body.excluded === 'boolean') {
      const mergeRequest = await MergeRequestDbService.setExcluded(id, body.excluded);
      return NextResponse.json({ mergeRequest });
    }

    if (typeof body.shortDescription === 'string') {
      const mergeRequest = await MergeRequestDbService.updateShortDescription(
        id,
        body.shortDescription
      );
      return NextResponse.json({ mergeRequest });
    }

    if (body.action === 'clean') {
      const mergeRequest = await processMergeRequestWithLlm(id, 'clean');
      return NextResponse.json({ mergeRequest });
    }

    return NextResponse.json({ error: 'Unsupported patch payload' }, { status: 400 });
  } catch (error) {
    console.error('Error updating merge request:', error);
    const message = error instanceof Error ? error.message : 'Failed to update merge request';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

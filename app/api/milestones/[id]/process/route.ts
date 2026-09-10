import { NextRequest, NextResponse } from 'next/server';
import { MergeRequestDbService } from '../../../../../lib/services/merge-request-service';
import { MilestoneService } from '../../../../../lib/services/milestone-service';
import { processMergeRequestWithLlm } from '../../../../../lib/services/mr-processing-service';

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id: milestoneId } = await context.params;
    const milestone = await MilestoneService.findById(milestoneId);
    if (!milestone) {
      return NextResponse.json({ error: 'Milestone not found' }, { status: 404 });
    }

    const body = await request.json().catch(() => ({}));
    const mergeRequestId = body.mergeRequestId as string | undefined;

    if (mergeRequestId) {
      const updated = await processMergeRequestWithLlm(mergeRequestId, 'shorten');
      return NextResponse.json({ mergeRequest: updated });
    }

    const candidates = (await MergeRequestDbService.listForProcessing(milestoneId)).filter(
      (mr) => !mr.shortDescription
    );

    return NextResponse.json({
      mergeRequests: candidates,
      total: candidates.length,
    });
  } catch (error) {
    console.error('Error processing merge requests:', error);
    const message = error instanceof Error ? error.message : 'Failed to process merge requests';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

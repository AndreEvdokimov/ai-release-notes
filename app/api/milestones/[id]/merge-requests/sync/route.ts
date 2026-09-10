import { NextResponse } from 'next/server';
import { syncMergeRequestsFromGitLab } from '../../../../../../lib/sync/merge-request-sync';

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const mergeRequests = await syncMergeRequestsFromGitLab(id);
    return NextResponse.json({ mergeRequests });
  } catch (error) {
    console.error('Error syncing merge requests:', error);
    const message = error instanceof Error ? error.message : 'Failed to sync merge requests';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

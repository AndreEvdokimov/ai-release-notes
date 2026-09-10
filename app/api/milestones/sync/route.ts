import { NextResponse } from 'next/server';
import { syncMilestonesFromGitLab } from '../../../../lib/sync/milestone-sync';

export async function POST() {
  try {
    const milestones = await syncMilestonesFromGitLab();
    return NextResponse.json({ milestones });
  } catch (error) {
    console.error('Error syncing milestones:', error);
    const message = error instanceof Error ? error.message : 'Failed to sync milestones';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

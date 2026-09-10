import { NextResponse } from 'next/server';
import { ReleaseNotesService } from '../../../../../../../../lib/services/release-notes-service';

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string; versionId: string }> }
) {
  try {
    const { id, versionId } = await context.params;
    const document = await ReleaseNotesService.restoreVersion(id, versionId);
    const current = await ReleaseNotesService.getCurrent(id);
    return NextResponse.json({
      document,
      currentVersion: current?.currentVersion ?? null,
    });
  } catch (error) {
    console.error('Error restoring release notes version:', error);
    const message = error instanceof Error ? error.message : 'Failed to restore version';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

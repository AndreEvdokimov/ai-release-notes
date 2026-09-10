import { NextResponse } from 'next/server';
import { ReleaseNotesService } from '../../../../../../lib/services/release-notes-service';

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const versions = await ReleaseNotesService.listVersions(id);
    return NextResponse.json({ versions });
  } catch (error) {
    console.error('Error listing release notes versions:', error);
    return NextResponse.json({ error: 'Failed to list versions' }, { status: 500 });
  }
}

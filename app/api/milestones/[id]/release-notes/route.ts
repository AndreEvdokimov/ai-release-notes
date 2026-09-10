import { NextRequest, NextResponse } from 'next/server';
import { compileReleaseNotesMarkdown } from '../../../../../lib/release-notes/compiler';
import { MergeRequestDbService } from '../../../../../lib/services/merge-request-service';
import { MilestoneService } from '../../../../../lib/services/milestone-service';
import { ReleaseNotesService } from '../../../../../lib/services/release-notes-service';

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const current = await ReleaseNotesService.getCurrent(id);
    return NextResponse.json({
      document: current?.document ?? null,
      currentVersion: current?.currentVersion ?? null,
    });
  } catch (error) {
    console.error('Error getting release notes:', error);
    return NextResponse.json({ error: 'Failed to get release notes' }, { status: 500 });
  }
}

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const milestone = await MilestoneService.findById(id);
    if (!milestone) {
      return NextResponse.json({ error: 'Milestone not found' }, { status: 404 });
    }

    const mergeRequests = await MergeRequestDbService.listByMilestone(id);
    const markdown = compileReleaseNotesMarkdown(milestone.title, mergeRequests);
    const result = await ReleaseNotesService.addVersion(id, markdown, 'generated');

    return NextResponse.json({
      document: result.document,
      currentVersion: result.version,
    });
  } catch (error) {
    console.error('Error generating release notes:', error);
    return NextResponse.json({ error: 'Failed to generate release notes' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    if (typeof body.markdown !== 'string') {
      return NextResponse.json({ error: 'markdown is required' }, { status: 400 });
    }

    const result = await ReleaseNotesService.addVersion(id, body.markdown, 'edited');
    return NextResponse.json({
      document: result.document,
      currentVersion: result.version,
    });
  } catch (error) {
    console.error('Error saving release notes:', error);
    return NextResponse.json({ error: 'Failed to save release notes' }, { status: 500 });
  }
}

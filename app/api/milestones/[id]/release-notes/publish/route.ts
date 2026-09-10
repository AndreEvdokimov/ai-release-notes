import { NextResponse } from 'next/server';
import { ProjectSettingsService } from '../../../../../../lib/prisma';
import { publishReleaseNotes } from '../../../../../../lib/release-notes/publisher';
import { MilestoneService } from '../../../../../../lib/services/milestone-service';
import { ReleaseNotesService } from '../../../../../../lib/services/release-notes-service';

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const settings = await ProjectSettingsService.getSettings();
    if (!settings?.publishUrl) {
      return NextResponse.json(
        { error: 'Publish URL is not configured. Set it on the settings page.' },
        { status: 400 }
      );
    }

    const milestone = await MilestoneService.findById(id);
    if (!milestone) {
      return NextResponse.json({ error: 'Milestone not found' }, { status: 404 });
    }

    const current = await ReleaseNotesService.getCurrent(id);
    if (!current?.currentVersion) {
      return NextResponse.json({ error: 'No release notes document to publish' }, { status: 400 });
    }

    await publishReleaseNotes({
      publishUrl: settings.publishUrl,
      publishUsername: settings.publishUsername,
      publishPassword: settings.publishPassword,
      markdown: current.currentVersion.markdown,
      milestoneTitle: milestone.title,
      milestoneId: id,
      versionId: current.currentVersion.id,
    });

    return NextResponse.json({
      success: true,
      versionId: current.currentVersion.id,
    });
  } catch (error) {
    console.error('Error publishing release notes:', error);
    const message = error instanceof Error ? error.message : 'Failed to publish';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

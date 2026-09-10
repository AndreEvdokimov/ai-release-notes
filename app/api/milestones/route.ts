import { NextRequest, NextResponse } from 'next/server';
import { ProjectSettingsService } from '../../../lib/prisma';
import { MilestoneService } from '../../../lib/services/milestone-service';

export async function GET() {
  try {
    const settings = await ProjectSettingsService.getSettings();
    if (!settings) {
      return NextResponse.json({ milestones: [] });
    }

    const milestones = await MilestoneService.listByProject(settings.id);
    return NextResponse.json({
      milestones,
      lastSelectedMilestoneId: settings.lastSelectedMilestoneId,
    });
  } catch (error) {
    console.error('Error listing milestones:', error);
    return NextResponse.json({ error: 'Failed to list milestones' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.lastSelectedMilestoneId || typeof body.lastSelectedMilestoneId !== 'string') {
      return NextResponse.json({ error: 'lastSelectedMilestoneId is required' }, { status: 400 });
    }

    await MilestoneService.setLastSelected(body.lastSelectedMilestoneId);
    return NextResponse.json({ lastSelectedMilestoneId: body.lastSelectedMilestoneId });
  } catch (error) {
    console.error('Error updating milestone selection:', error);
    return NextResponse.json({ error: 'Failed to update selection' }, { status: 500 });
  }
}

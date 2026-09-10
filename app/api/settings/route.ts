import { NextRequest, NextResponse } from 'next/server';
import { ProjectSettingsService } from '../../../lib/prisma';

export async function GET() {
  try {
    const settings = await ProjectSettingsService.getSettings();
    return NextResponse.json({ settings });
  } catch (error) {
    console.error('Error getting settings:', error);
    return NextResponse.json({ error: 'Failed to get settings' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();

    if (!data.gitlabProjectId || !data.ollamaUrl) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const settings = await ProjectSettingsService.saveSettings({
      gitlabProjectId: data.gitlabProjectId,
      ollamaUrl: data.ollamaUrl,
      excludedLabels: data.excludedLabels || '',
      excludedSubstrings: data.excludedSubstrings || '',
      llmModel: data.llmModel ?? null,
      publishUrl: data.publishUrl ?? null,
      publishUsername: data.publishUsername ?? null,
      publishPassword: data.publishPassword ?? null,
    });

    return NextResponse.json({ settings });
  } catch (error) {
    console.error('Error saving settings:', error);
    return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const data = await request.json();
    const settings = await ProjectSettingsService.updateSettings(data);
    return NextResponse.json({ settings });
  } catch (error) {
    console.error('Error updating settings:', error);
    const message = error instanceof Error ? error.message : 'Failed to update settings';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    await ProjectSettingsService.clearAllSettings();
    return NextResponse.json({ message: 'Settings cleared successfully' });
  } catch (error) {
    console.error('Error clearing settings:', error);
    return NextResponse.json({ error: 'Failed to clear settings' }, { status: 500 });
  }
}

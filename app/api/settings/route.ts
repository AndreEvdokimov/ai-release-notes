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
    });

    return NextResponse.json({ settings });
  } catch (error) {
    console.error('Error saving settings:', error);
    return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    // Удаляем все настройки для e2e тестов
    await ProjectSettingsService.clearAllSettings();
    return NextResponse.json({ message: 'Settings cleared successfully' });
  } catch (error) {
    console.error('Error clearing settings:', error);
    return NextResponse.json({ error: 'Failed to clear settings' }, { status: 500 });
  }
}

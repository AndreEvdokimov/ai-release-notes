import { NextRequest, NextResponse } from 'next/server';
import { gitlab, initializeGitLab } from '../gitlab';
import { ProjectSettingsService } from '../../../lib/prisma';

export async function GET(request: NextRequest) {
  try {
    // Получаем настройки проекта
    const settings = await ProjectSettingsService.getSettings();

    if (!settings?.gitlabProjectId) {
      return NextResponse.json(
        { error: 'GitLab project ID not configured' },
        { status: 400 }
      );
    }

    // Инициализируем GitLab API, если не инициализирован
    if (!gitlab.isInitialized) {
      if (!process.env.GITLAB_HOST || !process.env.GITLAB_TOKEN) {
        return NextResponse.json(
          { error: 'GitLab configuration not found. Please check environment variables.' },
          { status: 500 }
        );
      }

      initializeGitLab({
        host: process.env.GITLAB_HOST,
        token: process.env.GITLAB_TOKEN,
      });
    }

    // Получаем milestones из GitLab
    const result = await gitlab.milestones.getMilestones({
      projectId: settings.gitlabProjectId,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching milestones:', error);
    return NextResponse.json(
      { error: 'Failed to fetch milestones' },
      { status: 500 }
    );
  }
}

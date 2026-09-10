import { gitlab, initializeGitLab } from '../app/api/gitlab';
import { ProjectSettingsService } from './prisma';

export function ensureGitLabInitialized(): void {
  if (gitlab.isInitialized) {
    return;
  }

  const host = process.env.GITLAB_HOST || 'https://gitlab.com';
  const token = process.env.GITLAB_TOKEN;

  if (!token) {
    throw new Error('GITLAB_TOKEN environment variable is required');
  }

  initializeGitLab({
    host,
    token,
  });
}

export async function getProjectContext() {
  const settings = await ProjectSettingsService.getSettings();
  if (!settings) {
    throw new Error('Project settings not found. Please configure the project first.');
  }

  ensureGitLabInitialized();

  return {
    settings,
    projectId: settings.gitlabProjectId,
    filterSettings: {
      excludedLabels: settings.excludedLabels
        ? settings.excludedLabels
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
      excludedSubstrings: settings.excludedSubstrings
        ? settings.excludedSubstrings
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
    },
  };
}

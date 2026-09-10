export interface ReleaseNotesVersionDto {
  id: string;
  markdown: string;
  source: string;
  createdAt: string;
}

export class ReleaseNotesApiService {
  static async get(milestoneId: string) {
    const response = await fetch(`/api/milestones/${milestoneId}/release-notes`);
    if (!response.ok) {
      throw new Error('Failed to load release notes');
    }
    return response.json();
  }

  static async generate(milestoneId: string) {
    const response = await fetch(`/api/milestones/${milestoneId}/release-notes`, {
      method: 'POST',
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Failed to generate release notes');
    }
    return response.json();
  }

  static async save(milestoneId: string, markdown: string) {
    const response = await fetch(`/api/milestones/${milestoneId}/release-notes`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markdown }),
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Failed to save release notes');
    }
    return response.json();
  }

  static async listVersions(milestoneId: string): Promise<ReleaseNotesVersionDto[]> {
    const response = await fetch(`/api/milestones/${milestoneId}/release-notes/versions`);
    if (!response.ok) {
      throw new Error('Failed to list versions');
    }
    const data = await response.json();
    return data.versions ?? [];
  }

  static async restore(milestoneId: string, versionId: string) {
    const response = await fetch(
      `/api/milestones/${milestoneId}/release-notes/versions/${versionId}/restore`,
      { method: 'POST' }
    );
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Failed to restore version');
    }
    return response.json();
  }

  static async publish(milestoneId: string) {
    const response = await fetch(`/api/milestones/${milestoneId}/release-notes/publish`, {
      method: 'POST',
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Failed to publish');
    }
    return response.json();
  }
}

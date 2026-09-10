/**
 * Client helpers for milestones API (reads from DB; sync writes via GitLab).
 */

export interface MilestoneDto {
  id: string;
  gitlabId: number;
  title: string;
  state: string | null;
  projectSettingsId: string;
}

export class MilestonesApiService {
  static async list(): Promise<{
    milestones: MilestoneDto[];
    lastSelectedMilestoneId: string | null;
  }> {
    const response = await fetch('/api/milestones');
    if (!response.ok) {
      throw new Error('Failed to fetch milestones');
    }
    const data = await response.json();
    return {
      milestones: data.milestones ?? [],
      lastSelectedMilestoneId: data.lastSelectedMilestoneId ?? null,
    };
  }

  static async sync(): Promise<MilestoneDto[]> {
    const response = await fetch('/api/milestones/sync', { method: 'POST' });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Failed to sync milestones');
    }
    const data = await response.json();
    return data.milestones ?? [];
  }

  static async select(milestoneId: string): Promise<void> {
    const response = await fetch('/api/milestones', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lastSelectedMilestoneId: milestoneId }),
    });
    if (!response.ok) {
      throw new Error('Failed to save milestone selection');
    }
  }
}

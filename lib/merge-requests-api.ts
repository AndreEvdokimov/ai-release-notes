export interface MergeRequestDto {
  id: string;
  gitlabIid: number;
  title: string;
  webUrl: string | null;
  originalDescription: string | null;
  shortDescription: string | null;
  excluded: boolean;
  milestoneId: string;
}

export class MergeRequestsApiService {
  static async getById(
    mergeRequestId: string
  ): Promise<{ mergeRequest: MergeRequestDto; milestoneTitle: string | null }> {
    const response = await fetch(`/api/merge-requests/${mergeRequestId}`);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Failed to fetch merge request');
    }
    const data = await response.json();
    return { mergeRequest: data.mergeRequest, milestoneTitle: data.milestoneTitle ?? null };
  }

  static async list(milestoneId: string): Promise<MergeRequestDto[]> {
    const response = await fetch(`/api/milestones/${milestoneId}/merge-requests`);
    if (!response.ok) {
      throw new Error('Failed to fetch merge requests');
    }
    const data = await response.json();
    return data.mergeRequests ?? [];
  }

  static async sync(milestoneId: string): Promise<MergeRequestDto[]> {
    const response = await fetch(`/api/milestones/${milestoneId}/merge-requests/sync`, {
      method: 'POST',
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Failed to sync merge requests');
    }
    const data = await response.json();
    return data.mergeRequests ?? [];
  }

  static async listPendingForProcess(milestoneId: string): Promise<MergeRequestDto[]> {
    const response = await fetch(`/api/milestones/${milestoneId}/process`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Failed to list pending MRs');
    }
    const data = await response.json();
    return data.mergeRequests ?? [];
  }

  static async processOne(milestoneId: string, mergeRequestId: string): Promise<MergeRequestDto> {
    const response = await fetch(`/api/milestones/${milestoneId}/process`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mergeRequestId }),
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Failed to process merge request');
    }
    const data = await response.json();
    return data.mergeRequest;
  }

  static async patch(
    mergeRequestId: string,
    payload: { excluded?: boolean; shortDescription?: string; action?: 'clean' }
  ): Promise<MergeRequestDto> {
    const response = await fetch(`/api/merge-requests/${mergeRequestId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Failed to update merge request');
    }
    const data = await response.json();
    return data.mergeRequest;
  }
}

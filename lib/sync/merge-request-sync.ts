import { gitlab, MergeRequestState } from '../../app/api/gitlab';
import { getProjectContext } from '../gitlab-server';
import { MergeRequestDbService } from '../services/merge-request-service';
import { MilestoneService } from '../services/milestone-service';

export async function syncMergeRequestsFromGitLab(milestoneId: string) {
  const { projectId, filterSettings } = await getProjectContext();
  const milestone = await MilestoneService.findById(milestoneId);

  if (!milestone) {
    throw new Error('Milestone not found');
  }

  const result = await gitlab.mergeRequests.getMergeRequests(
    {
      projectId,
      milestone: milestone.title,
      state: MergeRequestState.Merged,
    },
    filterSettings
  );

  for (const mr of result.items) {
    await MergeRequestDbService.upsertFromRemote({
      milestoneId,
      gitlabIid: Number(mr.iid),
      title: mr.title,
      webUrl: mr.web_url ?? null,
      originalDescription: mr.description ?? null,
    });
  }

  return MergeRequestDbService.listByMilestone(milestoneId);
}

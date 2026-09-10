import { gitlab } from '../../app/api/gitlab';
import { getProjectContext } from '../gitlab-server';
import { MilestoneService } from '../services/milestone-service';

export async function syncMilestonesFromGitLab() {
  const { settings, projectId } = await getProjectContext();

  const result = await gitlab.milestones.getMilestones({
    projectId,
  });

  for (const milestone of result.items) {
    await MilestoneService.upsertFromRemote({
      projectSettingsId: settings.id,
      gitlabId: Number(milestone.id),
      title: milestone.title,
      state: milestone.state ?? null,
    });
  }

  return MilestoneService.listByProject(settings.id);
}

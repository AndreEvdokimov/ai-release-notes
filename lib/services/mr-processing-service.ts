import { createLlmService } from '../llm/llm-service';
import { ProjectSettingsService } from '../prisma';
import { MergeRequestDbService } from './merge-request-service';

export async function processMergeRequestWithLlm(
  mergeRequestId: string,
  action: 'shorten' | 'clean' = 'shorten'
) {
  const settings = await ProjectSettingsService.getSettings();
  if (!settings) {
    throw new Error('Project settings not found');
  }

  const mr = await MergeRequestDbService.findById(mergeRequestId);
  if (!mr) {
    throw new Error('Merge request not found');
  }

  if (mr.excluded) {
    throw new Error('Merge request is excluded from processing');
  }

  const llm = createLlmService({
    baseUrl: settings.ollamaUrl,
    model: settings.llmModel,
  });

  const sourceText = mr.originalDescription || mr.title;
  const shortDescription =
    action === 'clean'
      ? await llm.cleanTechnicalDetails(mr.title, sourceText)
      : await llm.shortenDescription(mr.title, sourceText);

  return MergeRequestDbService.updateShortDescription(mergeRequestId, shortDescription);
}

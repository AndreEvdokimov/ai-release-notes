export interface PublishReleaseNotesInput {
  publishUrl: string;
  publishUsername?: string | null;
  publishPassword?: string | null;
  markdown: string;
  milestoneTitle: string;
  milestoneId: string;
  versionId: string;
}

export async function publishReleaseNotes(
  input: PublishReleaseNotesInput,
  fetchImpl?: typeof fetch
): Promise<Response> {
  if (!input.publishUrl) {
    throw new Error('Publish URL is not configured');
  }

  const doFetch = fetchImpl ?? globalThis.fetch;
  if (!doFetch) {
    throw new Error('fetch is not available');
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (input.publishUsername) {
    const token = Buffer.from(`${input.publishUsername}:${input.publishPassword || ''}`).toString(
      'base64'
    );
    headers.Authorization = `Basic ${token}`;
  } else if (input.publishPassword) {
    headers.Authorization = `Bearer ${input.publishPassword}`;
  }

  const response = await doFetch(input.publishUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      markdown: input.markdown,
      milestoneTitle: input.milestoneTitle,
      milestoneId: input.milestoneId,
      versionId: input.versionId,
    }),
  });

  if (!response.ok) {
    throw new Error(`Publish failed with status ${response.status}`);
  }

  return response;
}

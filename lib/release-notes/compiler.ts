export interface ReleaseNotesMrInput {
  gitlabIid: number;
  title: string;
  shortDescription: string | null;
  webUrl?: string | null;
  excluded?: boolean;
}

export function compileReleaseNotesMarkdown(
  milestoneTitle: string,
  mergeRequests: ReleaseNotesMrInput[]
): string {
  const included = mergeRequests.filter((mr) => !mr.excluded && mr.shortDescription?.trim());

  const lines: string[] = [`# ${milestoneTitle}`, '', '## Changes', ''];

  if (included.length === 0) {
    lines.push('_No merge requests included._', '');
    return lines.join('\n');
  }

  for (const mr of included) {
    const heading = mr.webUrl
      ? `### [!${mr.gitlabIid}](${mr.webUrl}) ${mr.title}`
      : `### !${mr.gitlabIid} ${mr.title}`;
    lines.push(heading, '', mr.shortDescription!.trim(), '');
  }

  return `${lines.join('\n').trimEnd()}\n`;
}

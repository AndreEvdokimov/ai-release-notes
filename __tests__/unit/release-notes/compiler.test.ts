import { compileReleaseNotesMarkdown } from '../../../lib/release-notes/compiler';

describe('compileReleaseNotesMarkdown', () => {
  it('compiles included MRs into markdown', () => {
    const markdown = compileReleaseNotesMarkdown('v1.0', [
      {
        gitlabIid: 1,
        title: 'Feature A',
        shortDescription: 'Adds A',
        webUrl: 'https://gitlab.example/mr/1',
      },
      {
        gitlabIid: 2,
        title: 'Skip me',
        shortDescription: 'Should not appear',
        excluded: true,
      },
      {
        gitlabIid: 3,
        title: 'No short',
        shortDescription: null,
      },
    ]);

    expect(markdown).toContain('# v1.0');
    expect(markdown).toContain('[!1](https://gitlab.example/mr/1) Feature A');
    expect(markdown).toContain('Adds A');
    expect(markdown).not.toContain('Skip me');
    expect(markdown).not.toContain('No short');
  });

  it('handles empty included list', () => {
    const markdown = compileReleaseNotesMarkdown('Empty', []);
    expect(markdown).toContain('_No merge requests included._');
  });
});

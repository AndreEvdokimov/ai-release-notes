import { publishReleaseNotes } from '../../../lib/release-notes/publisher';

describe('publishReleaseNotes', () => {
  it('posts markdown with basic auth', async () => {
    const fetchImpl = jest.fn().mockResolvedValue({ ok: true, status: 200 });

    await publishReleaseNotes(
      {
        publishUrl: 'https://example.com/rn',
        publishUsername: 'user',
        publishPassword: 'pass',
        markdown: '# RN',
        milestoneTitle: 'v1',
        milestoneId: 'm1',
        versionId: 'v1',
      },
      fetchImpl as unknown as typeof fetch
    );

    expect(fetchImpl).toHaveBeenCalledWith(
      'https://example.com/rn',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: `Basic ${Buffer.from('user:pass').toString('base64')}`,
        }),
      })
    );
  });

  it('uses bearer token when username is empty', async () => {
    const fetchImpl = jest.fn().mockResolvedValue({ ok: true, status: 200 });

    await publishReleaseNotes(
      {
        publishUrl: 'https://example.com/rn',
        publishUsername: '',
        publishPassword: 'token123',
        markdown: '# RN',
        milestoneTitle: 'v1',
        milestoneId: 'm1',
        versionId: 'v1',
      },
      fetchImpl as unknown as typeof fetch
    );

    expect(fetchImpl).toHaveBeenCalledWith(
      'https://example.com/rn',
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer token123',
        }),
      })
    );
  });

  it('throws when publishUrl is missing', async () => {
    await expect(
      publishReleaseNotes({
        publishUrl: '',
        markdown: '# RN',
        milestoneTitle: 'v1',
        milestoneId: 'm1',
        versionId: 'v1',
      })
    ).rejects.toThrow('Publish URL is not configured');
  });
});

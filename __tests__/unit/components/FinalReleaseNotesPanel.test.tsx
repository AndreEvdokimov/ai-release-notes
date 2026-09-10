import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantineProvider } from '@mantine/core';
import { FinalReleaseNotesPanel } from '../../../components/FinalReleaseNotesPanel/FinalReleaseNotesPanel';
import { ReleaseNotesApiService } from '../../../lib/release-notes-api';

jest.mock('../../../lib/release-notes-api', () => ({
  ReleaseNotesApiService: {
    get: jest.fn(),
    generate: jest.fn(),
    save: jest.fn(),
    listVersions: jest.fn(),
    restore: jest.fn(),
    publish: jest.fn(),
  },
}));

const mockGet = jest.mocked(ReleaseNotesApiService.get);
const mockGenerate = jest.mocked(ReleaseNotesApiService.generate);
const mockListVersions = jest.mocked(ReleaseNotesApiService.listVersions);

describe('FinalReleaseNotesPanel', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGet.mockResolvedValue({
      document: { id: 'd1', currentVersionId: 'v1' },
      currentVersion: {
        id: 'v1',
        markdown: '# Current',
        source: 'generated',
        createdAt: new Date().toISOString(),
      },
    });
    mockListVersions.mockResolvedValue([
      {
        id: 'v1',
        markdown: '# Current',
        source: 'generated',
        createdAt: new Date().toISOString(),
      },
    ]);
  });

  it('loads current markdown from API', async () => {
    render(
      <MantineProvider>
        <FinalReleaseNotesPanel milestoneId="m1" canPublish />
      </MantineProvider>
    );

    expect(await screen.findByDisplayValue('# Current')).toBeInTheDocument();
  });

  it('generates a new release notes version', async () => {
    mockGenerate.mockResolvedValue({
      document: { id: 'd1', currentVersionId: 'v2' },
      currentVersion: {
        id: 'v2',
        markdown: '# Generated',
        source: 'generated',
        createdAt: new Date().toISOString(),
      },
    });

    const user = userEvent.setup();
    render(
      <MantineProvider>
        <FinalReleaseNotesPanel milestoneId="m1" canPublish />
      </MantineProvider>
    );

    await screen.findByDisplayValue('# Current');
    await user.click(screen.getByTestId('generate-release-notes'));

    await waitFor(() => {
      expect(mockGenerate).toHaveBeenCalledWith('m1');
    });
  });
});

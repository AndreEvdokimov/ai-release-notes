import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantineProvider } from '@mantine/core';
import { ReleaseNotesPage } from '../../../components/ReleaseNotesPage/ReleaseNotesPage';
import { MergeRequestsApiService } from '../../../lib/merge-requests-api';

jest.mock('../../../lib/merge-requests-api', () => ({
  MergeRequestsApiService: {
    list: jest.fn(),
    sync: jest.fn(),
    listPendingForProcess: jest.fn(),
    processOne: jest.fn(),
    patch: jest.fn(),
  },
}));

jest.mock('next/link', () => {
  return ({ children, href, ...props }: any) => (
    <a href={href} {...props}>
      {children}
    </a>
  );
});

const mockList = jest.mocked(MergeRequestsApiService.list);
const mockSync = jest.mocked(MergeRequestsApiService.sync);
const mockPatch = jest.mocked(MergeRequestsApiService.patch);

const sampleMr = {
  id: 'mr1',
  gitlabIid: 10,
  title: 'Add feature',
  webUrl: 'https://gitlab.example/mr/10',
  originalDescription: 'Original long text',
  shortDescription: 'Short text',
  excluded: false,
  milestoneId: 'm1',
};

function renderPage() {
  return render(
    <MantineProvider>
      <ReleaseNotesPage milestoneId="m1" milestoneTitle="v1.0" />
    </MantineProvider>
  );
}

describe('ReleaseNotesPage MR processing', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('loads merge requests from DB API', async () => {
    mockList.mockResolvedValue([sampleMr]);
    renderPage();
    expect(await screen.findByText(/Add feature/)).toBeInTheDocument();
    expect(screen.getByText('Short text')).toBeInTheDocument();
  });

  it('syncs merge requests on button click', async () => {
    mockList.mockResolvedValue([]);
    mockSync.mockResolvedValue([sampleMr]);
    const user = userEvent.setup();
    renderPage();

    await screen.findByTestId('empty-mrs');
    await user.click(screen.getByTestId('sync-merge-requests'));

    await waitFor(() => {
      expect(screen.getByText(/Add feature/)).toBeInTheDocument();
    });
  });

  it('links each merge request to a standalone editor page opened in a new tab', async () => {
    mockList.mockResolvedValue([sampleMr]);
    renderPage();

    const editLink = await screen.findByTestId('edit-mr-mr1');
    expect(editLink).toHaveAttribute('href', '/merge-requests/mr1/edit');
    expect(editLink).toHaveAttribute('target', '_blank');
  });

  it('excludes a merge request from the release notes', async () => {
    mockList.mockResolvedValue([sampleMr]);
    mockPatch.mockResolvedValue({ ...sampleMr, excluded: true });
    const user = userEvent.setup();
    renderPage();

    await screen.findByText(/Add feature/);
    await user.click(screen.getByText('Исключить'));

    await waitFor(() => {
      expect(mockPatch).toHaveBeenCalledWith('mr1', { excluded: true });
    });
  });
});

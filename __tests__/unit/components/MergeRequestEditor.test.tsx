import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantineProvider } from '@mantine/core';
import { MergeRequestEditor } from '../../../components/MergeRequestEditor/MergeRequestEditor';
import { MergeRequestsApiService } from '../../../lib/merge-requests-api';

jest.mock('../../../lib/merge-requests-api', () => ({
  MergeRequestsApiService: {
    getById: jest.fn(),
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

const mockGetById = jest.mocked(MergeRequestsApiService.getById);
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

function renderEditor() {
  return render(
    <MantineProvider>
      <MergeRequestEditor mergeRequestId="mr1" />
    </MantineProvider>
  );
}

describe('MergeRequestEditor', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('loads and displays the merge request details', async () => {
    mockGetById.mockResolvedValue({ mergeRequest: sampleMr, milestoneTitle: 'v1.0' });
    renderEditor();

    expect(await screen.findByText(/Add feature/)).toBeInTheDocument();
    expect(screen.getByDisplayValue('Original long text')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Short text')).toBeInTheDocument();
    expect(screen.getByTestId('back-to-milestone')).toHaveAttribute('href', '/milestones/m1');
  });

  it('saves the edited short description', async () => {
    mockGetById.mockResolvedValue({ mergeRequest: sampleMr, milestoneTitle: 'v1.0' });
    mockPatch.mockResolvedValue({ ...sampleMr, shortDescription: 'Updated text' });
    const user = userEvent.setup();
    renderEditor();

    const textarea = await screen.findByTestId('short-description-input');
    await user.clear(textarea);
    await user.type(textarea, 'Updated text');
    await user.click(screen.getByTestId('save-short-description'));

    await waitFor(() => {
      expect(mockPatch).toHaveBeenCalledWith('mr1', { shortDescription: 'Updated text' });
    });
    expect(await screen.findByTestId('mr-editor-success')).toBeInTheDocument();
  });

  it('cleans the short description via LLM', async () => {
    mockGetById.mockResolvedValue({ mergeRequest: sampleMr, milestoneTitle: 'v1.0' });
    mockPatch.mockResolvedValue({ ...sampleMr, shortDescription: 'Cleaned text' });
    const user = userEvent.setup();
    renderEditor();

    await screen.findByTestId('short-description-input');
    await user.click(screen.getByTestId('clean-short-description'));

    await waitFor(() => {
      expect(mockPatch).toHaveBeenCalledWith('mr1', { action: 'clean' });
    });
    expect(await screen.findByDisplayValue('Cleaned text')).toBeInTheDocument();
  });

  it('shows an error message when loading fails', async () => {
    mockGetById.mockRejectedValue(new Error('Not found'));
    renderEditor();

    expect(await screen.findByTestId('mr-editor-error')).toHaveTextContent('Not found');
  });
});

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantineProvider } from '@mantine/core';
import { MilestoneSidebar } from '../../../components/MilestoneSidebar/MilestoneSidebar';
import { MilestonesApiService } from '../../../lib/milestones-api';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  usePathname: () => '/',
}));

jest.mock('next/link', () => {
  return ({ children, href, ...props }: any) => (
    <a href={href} {...props}>
      {children}
    </a>
  );
});

jest.mock('../../../lib/milestones-api', () => ({
  MilestonesApiService: {
    list: jest.fn(),
    sync: jest.fn(),
    select: jest.fn(),
  },
}));

const mockList = jest.mocked(MilestonesApiService.list);
const mockSync = jest.mocked(MilestonesApiService.sync);

function renderSidebar() {
  return render(
    <MantineProvider>
      <MilestoneSidebar />
    </MantineProvider>
  );
}

describe('MilestoneSidebar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('displays milestones loaded from the database API', async () => {
    mockList.mockResolvedValue({
      milestones: [
        {
          id: 'm1',
          gitlabId: 1,
          title: 'v1.0.0',
          state: 'active',
          projectSettingsId: 'main',
        },
      ],
      lastSelectedMilestoneId: null,
    });

    renderSidebar();

    expect(await screen.findByText('v1.0.0')).toBeInTheDocument();
    expect(screen.getByTestId('link-to-setup')).toHaveAttribute('href', '/setup');
  });

  it('shows empty state when no milestones in DB', async () => {
    mockList.mockResolvedValue({ milestones: [], lastSelectedMilestoneId: null });

    renderSidebar();

    expect(await screen.findByTestId('empty-milestones')).toBeInTheDocument();
  });

  it('shows a status badge for each milestone', async () => {
    mockList.mockResolvedValue({
      milestones: [
        { id: 'm1', gitlabId: 2, title: 'v2.0.0', state: 'active', projectSettingsId: 'main' },
        { id: 'm2', gitlabId: 1, title: 'v1.0.0', state: 'closed', projectSettingsId: 'main' },
      ],
      lastSelectedMilestoneId: null,
    });

    renderSidebar();

    await screen.findByText('v2.0.0');
    expect(screen.getByText('Открыт')).toBeInTheDocument();
    expect(screen.getByText('Закрыт')).toBeInTheDocument();
  });

  it('filters to only open milestones when the switch is toggled', async () => {
    mockList.mockResolvedValue({
      milestones: [
        { id: 'm1', gitlabId: 2, title: 'v2.0.0', state: 'active', projectSettingsId: 'main' },
        { id: 'm2', gitlabId: 1, title: 'v1.0.0', state: 'closed', projectSettingsId: 'main' },
      ],
      lastSelectedMilestoneId: null,
    });

    const user = userEvent.setup();
    renderSidebar();

    await screen.findByText('v1.0.0');
    await user.click(screen.getByTestId('only-open-switch'));

    expect(screen.getByText('v2.0.0')).toBeInTheDocument();
    expect(screen.queryByText('v1.0.0')).not.toBeInTheDocument();
  });

  it('syncs milestones and updates the list', async () => {
    mockList.mockResolvedValue({ milestones: [], lastSelectedMilestoneId: null });
    mockSync.mockResolvedValue([
      {
        id: 'm2',
        gitlabId: 2,
        title: 'v2.0.0',
        state: 'active',
        projectSettingsId: 'main',
      },
    ]);

    const user = userEvent.setup();
    renderSidebar();

    await screen.findByTestId('empty-milestones');
    await user.click(screen.getByTestId('sync-milestones'));

    await waitFor(() => {
      expect(screen.getByText('v2.0.0')).toBeInTheDocument();
    });
    expect(mockSync).toHaveBeenCalled();
  });
});

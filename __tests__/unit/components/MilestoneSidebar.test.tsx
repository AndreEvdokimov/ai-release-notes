import React from 'react';
import { screen, fireEvent, waitFor, act } from '@testing-library/react';
import { render } from '../../../test-utils/render';
import { MilestoneSidebar } from '../../../components/MilestoneSidebar/MilestoneSidebar';

// Mock Next.js router
const mockRouter = {
  push: jest.fn(),
};
jest.mock('next/navigation', () => ({
  useRouter: () => mockRouter,
}));

// Mock fetch globally
global.fetch = jest.fn();

// Mock ProjectSettingsService
jest.mock('../../../lib/prisma', () => ({
  ProjectSettingsService: {
    getSettings: jest.fn(),
    updateSettings: jest.fn(),
  },
}));

const { ProjectSettingsService } = require('../../../lib/prisma');

describe('MilestoneSidebar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRouter.push.mockClear();
    (global.fetch as jest.Mock).mockClear();
  });

  it('renders loading state initially', () => {
    ProjectSettingsService.getSettings.mockResolvedValue({
      gitlabProjectId: '123',
    });

    render(<MilestoneSidebar />);

    expect(screen.getByText('Loading milestones...')).toBeInTheDocument();
  });

  it('renders error when project ID is not configured', async () => {
    // Mock settings to return null (no project configured)
    ProjectSettingsService.getSettings.mockResolvedValue(null);

    // Mock fetch to return error from API
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: 'GitLab project ID not configured' }),
    });

    await act(async () => {
      render(<MilestoneSidebar />);
    });

    await waitFor(() => {
      expect(screen.getByText('GitLab project ID not configured')).toBeInTheDocument();
    });
  });

  it('renders milestones when loaded successfully', async () => {
    const mockMilestones = {
      items: [
        {
          id: 1,
          title: 'Sprint 1',
          state: 'active',
          due_date: '2025-12-31',
        },
        {
          id: 2,
          title: 'Sprint 2',
          state: 'closed',
          due_date: null,
        },
      ],
      summary: {
        total: 2,
        active: 1,
        closed: 1,
      },
    };

    ProjectSettingsService.getSettings.mockResolvedValue({
      gitlabProjectId: '123',
    });

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockMilestones,
    });

    await act(async () => {
      render(<MilestoneSidebar />);
    });

    await waitFor(() => {
      expect(screen.getByText('Milestones (2)')).toBeInTheDocument();
      expect(screen.getByText('Active: 1')).toBeInTheDocument();
      expect(screen.getByText('Closed: 1')).toBeInTheDocument();
      expect(screen.getByText('Sprint 1')).toBeInTheDocument();
      expect(screen.getByText('Sprint 2')).toBeInTheDocument();
    });
  });

  it('renders empty state when no milestones found', async () => {
    const mockMilestones = {
      items: [],
      summary: {
        total: 0,
        active: 0,
        closed: 0,
      },
    };

    ProjectSettingsService.getSettings.mockResolvedValue({
      gitlabProjectId: '123',
    });

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockMilestones,
    });

    await act(async () => {
      render(<MilestoneSidebar />);
    });

    await waitFor(() => {
      expect(screen.getByText('No milestones found for this project.')).toBeInTheDocument();
    });
  });

  it('handles API error gracefully', async () => {
    ProjectSettingsService.getSettings.mockResolvedValue({
      gitlabProjectId: '123',
    });

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: 'Failed to fetch milestones' }),
    });

    await act(async () => {
      render(<MilestoneSidebar />);
    });

    await waitFor(() => {
      expect(screen.getByText('Failed to fetch milestones')).toBeInTheDocument();
    });
  });

  it('calls onMilestoneSelect callback when milestone is selected', async () => {
    const mockOnSelect = jest.fn();
    const mockMilestones = {
      items: [
        {
          id: 1,
          title: 'Sprint 1',
          state: 'active',
        },
      ],
      summary: {
        total: 1,
        active: 1,
        closed: 0,
      },
    };

    ProjectSettingsService.getSettings.mockResolvedValue({
      gitlabProjectId: '123',
    });

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockMilestones,
    });

    await act(async () => {
      render(<MilestoneSidebar onMilestoneSelect={mockOnSelect} />);
    });

    await waitFor(() => {
      expect(screen.getByText('Sprint 1')).toBeInTheDocument();
    });

    await act(async () => {
      fireEvent.click(screen.getByText('Sprint 1'));
    });

    expect(mockOnSelect).toHaveBeenCalledWith(1);
  });

  it('saves selected milestone to database', async () => {
    const mockMilestones = {
      items: [
        {
          id: 5,
          title: 'Sprint 5',
          state: 'active',
        },
      ],
      summary: {
        total: 1,
        active: 1,
        closed: 0,
      },
    };

    ProjectSettingsService.getSettings.mockResolvedValue({
      gitlabProjectId: '123',
    });

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockMilestones,
    });

    await act(async () => {
      render(<MilestoneSidebar />);
    });

    await waitFor(() => {
      expect(screen.getByText('Sprint 5')).toBeInTheDocument();
    });

    await act(async () => {
      fireEvent.click(screen.getByText('Sprint 5'));
    });

    expect(ProjectSettingsService.updateSettings).toHaveBeenCalledWith({
      selectedMilestoneId: 5,
    });
  });

  it('loads previously selected milestone', async () => {
    const mockMilestones = {
      items: [
        {
          id: 3,
          title: 'Sprint 3',
          state: 'active',
        },
      ],
      summary: {
        total: 1,
        active: 1,
        closed: 0,
      },
    };

    ProjectSettingsService.getSettings
      .mockResolvedValueOnce({
        gitlabProjectId: '123',
        selectedMilestoneId: 3,
      })
      .mockResolvedValueOnce({
        gitlabProjectId: '123',
        selectedMilestoneId: 3,
      });

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockMilestones,
    });

    await act(async () => {
      render(<MilestoneSidebar />);
    });

    await waitFor(() => {
      expect(screen.getByText('Sprint 3')).toBeInTheDocument();
    });

    // Check that the milestone is marked as active/selected
    // NavLink from Mantine should have data-active attribute when active
    const navLink = screen.getByText('Sprint 3').closest('.mantine-NavLink-root');
    expect(navLink).toHaveAttribute('data-active', 'true');
  });

  it('navigates to milestone page when milestone is selected', async () => {
    const mockMilestones = {
      items: [
        {
          id: 10,
          title: 'Release v1.0',
          state: 'active',
        },
      ],
      summary: {
        total: 1,
        active: 1,
        closed: 0,
      },
    };

    ProjectSettingsService.getSettings.mockResolvedValue({
      gitlabProjectId: '123',
    });

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockMilestones,
    });

    await act(async () => {
      render(<MilestoneSidebar />);
    });

    await waitFor(() => {
      expect(screen.getByText('Release v1.0')).toBeInTheDocument();
    });

    await act(async () => {
      fireEvent.click(screen.getByText('Release v1.0'));
    });

    expect(mockRouter.push).toHaveBeenCalledWith('/milestone/10');
  });
});

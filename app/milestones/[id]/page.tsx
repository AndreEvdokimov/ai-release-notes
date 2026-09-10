'use client';

import React, { useEffect, useState } from 'react';
import { AppShellLayout } from '../../../components/AppShellLayout';
import { FinalReleaseNotesPanel } from '../../../components/FinalReleaseNotesPanel';
import { ReleaseNotesPage } from '../../../components/ReleaseNotesPage';
import { SettingsApiService } from '../../../lib/settings-api';

async function fetchMilestoneTitle(id: string): Promise<string | undefined> {
  const response = await fetch(`/api/milestones/${id}/merge-requests`);
  if (!response.ok) {
    return undefined;
  }
  const data = await response.json();
  return data.milestone?.title;
}

export default function MilestoneReleaseNotesRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = React.use(params);
  const [title, setTitle] = useState<string | undefined>();
  const [canPublish, setCanPublish] = useState(false);

  useEffect(() => {
    fetchMilestoneTitle(id).then(setTitle);
    SettingsApiService.getSettings()
      .then((settings) => setCanPublish(Boolean(settings?.publishUrl)))
      .catch(() => setCanPublish(false));
  }, [id]);

  return (
    <AppShellLayout>
      <ReleaseNotesPage milestoneId={id} milestoneTitle={title}>
        <FinalReleaseNotesPanel milestoneId={id} canPublish={canPublish} />
      </ReleaseNotesPage>
    </AppShellLayout>
  );
}

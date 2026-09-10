'use client';

import React from 'react';
import { MergeRequestEditor } from '../../../../components/MergeRequestEditor/MergeRequestEditor';

export default function MergeRequestEditRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = React.use(params);

  return <MergeRequestEditor mergeRequestId={id} />;
}

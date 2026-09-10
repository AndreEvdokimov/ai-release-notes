'use client';

import React from 'react';
import { AppShell } from '@mantine/core';
import { MilestoneSidebar } from '../MilestoneSidebar';

export interface AppShellLayoutProps {
  children: React.ReactNode;
}

export function AppShellLayout({ children }: AppShellLayoutProps) {
  return (
    <AppShell navbar={{ width: 280, breakpoint: 'sm' }} padding="md">
      <AppShell.Navbar>
        <MilestoneSidebar />
      </AppShell.Navbar>
      <AppShell.Main>{children}</AppShell.Main>
    </AppShell>
  );
}

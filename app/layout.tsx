import '@mantine/core/styles.css';

import React from 'react';
import { ColorSchemeScript, mantineHtmlProps, MantineProvider } from '@mantine/core';
import { QueryProvider } from '../components/QueryProvider';
import { FirstLaunchChecker } from '../components/FirstLaunchChecker';
import { theme } from '../theme';

export const metadata = {
  title: 'AI Release Notes Generator',
  description: 'Генератор Release Notes с использованием AI для GitLab проектов',
};

export default function RootLayout({ children }: { children: any }) {
  return (
    <html lang="en" {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript />
        <link rel="shortcut icon" href="/favicon.svg" />
        <meta
          name="viewport"
          content="minimum-scale=1, initial-scale=1, width=device-width, user-scalable=no"
        />
      </head>
      <body>
        <QueryProvider>
          <MantineProvider theme={theme}>
            <FirstLaunchChecker>{children}</FirstLaunchChecker>
          </MantineProvider>
        </QueryProvider>
      </body>
    </html>
  );
}

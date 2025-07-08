'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Container, Text } from '@mantine/core';
import { SettingsApiService } from '../../lib/settings-api';

export interface FirstLaunchCheckerProps {
  children: React.ReactNode;
}

export function FirstLaunchChecker({ children }: FirstLaunchCheckerProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasSettings, setHasSettings] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const checkSettings = async () => {
      try {
        // Если пользователь уже на странице настроек, не проверяем редирект
        if (pathname === '/setup') {
          setIsLoading(false);
          return;
        }

        const settings = await SettingsApiService.getSettings();

        if (!settings || !settings.gitlabProjectId || !settings.ollamaUrl) {
          // Настройки отсутствуют или неполные - редиректим на страницу настроек
          router.push('/setup');
          return;
        }

        // Настройки корректные - остаемся на текущей странице
        setHasSettings(true);
      } catch (error) {
        console.error('Error checking settings:', error);
        // В случае ошибки также перенаправляем на настройки
        if (pathname !== '/setup') {
          router.push('/setup');
        }
      } finally {
        setIsLoading(false);
      }
    };

    checkSettings();
  }, [router, pathname]);

  // Показываем индикатор загрузки
  if (isLoading) {
    return (
      <Container size="sm" py="xl">
        <Text ta="center">Проверка настроек...</Text>
      </Container>
    );
  }

  // Если мы на странице настроек или настройки есть - показываем контент
  if (pathname === '/setup' || hasSettings) {
    return <>{children}</>;
  }

  // В остальных случаях показываем загрузку (во время редиректа)
  return (
    <Container size="sm" py="xl">
      <Text ta="center">Перенаправление...</Text>
    </Container>
  );
}

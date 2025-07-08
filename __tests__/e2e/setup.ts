import { execSync } from 'child_process';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const testDbPath = path.join(process.cwd(), 'test-e2e-isolated.db');

export class E2ETestSetup {
  private static prisma: PrismaClient;

  static async setupDatabase() {
    // Создаем отдельную базу данных для e2e тестов
    process.env.DATABASE_URL = `file:${testDbPath}`;

    // Инициализируем Prisma клиент
    this.prisma = new PrismaClient({
      datasources: {
        db: {
          url: process.env.DATABASE_URL,
        },
      },
    });

    try {
      // Создаем схему базы данных
      execSync('npx prisma db push --force-reset', {
        stdio: 'pipe',
        env: { ...process.env, DATABASE_URL: process.env.DATABASE_URL },
      });
    } catch (error) {
      console.warn('Warning: Could not reset database schema');
    }

    return this.prisma;
  }

  static async clearDatabase() {
    if (this.prisma) {
      try {
        await this.prisma.projectSettings.deleteMany({});
      } catch (error) {
        console.warn('Warning: Could not clear database');
      }
    }
  }

  static async teardown() {
    if (this.prisma) {
      await this.prisma.$disconnect();
    }

    // Удаляем тестовую базу данных
    try {
      const fs = require('fs');
      if (fs.existsSync(testDbPath)) {
        fs.unlinkSync(testDbPath);
      }
    } catch (error) {
      console.warn('Warning: Could not remove test database file');
    }
  }
}

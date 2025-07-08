import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';

describe('GitLab CI/CD Notifications Configuration', () => {
  let ciConfig: any;

  beforeAll(() => {
    const ciFilePath = path.join(process.cwd(), '.gitlab-ci.yml');
    const ciFileContent = fs.readFileSync(ciFilePath, 'utf8');
    ciConfig = yaml.load(ciFileContent);
  });

  describe('Notification Stage', () => {
    it('should have notify stage defined', () => {
      expect(ciConfig.stages).toContain('notify');
    });

    it('should have notify stage as last stage', () => {
      const lastStage = ciConfig.stages[ciConfig.stages.length - 1];
      expect(lastStage).toBe('notify');
    });
  });

  describe('Success Notification Job', () => {
    let successJob: any;

    beforeAll(() => {
      successJob = ciConfig['notify:success'];
    });

    it('should exist and be properly configured', () => {
      expect(successJob).toBeDefined();
      expect(successJob.stage).toBe('notify');
    });

    it('should run only on success', () => {
      expect(successJob.when).toBe('on_success');
    });

    it('should depend on deploy job', () => {
      expect(successJob.dependencies).toEqual(['deploy:production']);
    });

    it('should only run on main branch', () => {
      expect(successJob.only).toEqual(['main']);
    });

    it('should have success notification scripts', () => {
      expect(successJob.script).toBeDefined();
      expect(Array.isArray(successJob.script)).toBe(true);
      expect(successJob.script.length).toBeGreaterThan(0);

      // Проверяем наличие успешных сообщений
      const scriptText = successJob.script.join(' ');
      expect(scriptText).toMatch(/success/i);
      expect(scriptText).toMatch(/completed/i);
    });

    it('should have environment variables for notification type', () => {
      expect(successJob.variables).toBeDefined();
      expect(successJob.variables.NOTIFICATION_TYPE).toBe('success');
      expect(successJob.variables.ENVIRONMENT).toBe('production');
    });
  });

  describe('Failure Notification Job', () => {
    let failureJob: any;

    beforeAll(() => {
      failureJob = ciConfig['notify:failure'];
    });

    it('should exist and be properly configured', () => {
      expect(failureJob).toBeDefined();
      expect(failureJob.stage).toBe('notify');
    });

    it('should run only on failure', () => {
      expect(failureJob.when).toBe('on_failure');
    });

    it('should allow failure to not block pipeline', () => {
      expect(failureJob.allow_failure).toBe(true);
    });

    it('should not have explicit dependencies (runs on any failure)', () => {
      expect(failureJob.dependencies).toBeUndefined();
    });

    it('should only run on main branch', () => {
      expect(failureJob.only).toEqual(['main']);
    });

    it('should have failure notification scripts', () => {
      expect(failureJob.script).toBeDefined();
      expect(Array.isArray(failureJob.script)).toBe(true);
      expect(failureJob.script.length).toBeGreaterThan(0);

      // Проверяем наличие сообщений об ошибках
      const scriptText = failureJob.script.join(' ');
      expect(scriptText).toMatch(/failed/i);
      expect(scriptText).toMatch(/check/i);
    });

    it('should have environment variables for notification type', () => {
      expect(failureJob.variables).toBeDefined();
      expect(failureJob.variables.NOTIFICATION_TYPE).toBe('failure');
    });
  });

  describe('Notification Logic', () => {
    it('success notification should not run if deploy fails', () => {
      const successJob = ciConfig['notify:success'];

      // Success notification зависит от deploy, поэтому не запустится если deploy провалится
      expect(successJob.dependencies).toEqual(['deploy:production']);
      expect(successJob.when).toBe('on_success');
    });

    it('failure notification should run independently of other jobs', () => {
      const failureJob = ciConfig['notify:failure'];

      // Failure notification не имеет dependencies и запускается при любой ошибке
      expect(failureJob.dependencies).toBeUndefined();
      expect(failureJob.when).toBe('on_failure');
      expect(failureJob.allow_failure).toBe(true);
    });

    it('both notifications should only run on main branch', () => {
      const successJob = ciConfig['notify:success'];
      const failureJob = ciConfig['notify:failure'];

      expect(successJob.only).toEqual(['main']);
      expect(failureJob.only).toEqual(['main']);
    });
  });

  describe('Notification Content', () => {
    it('success notification should contain positive messages', () => {
      const successJob = ciConfig['notify:success'];
      const scriptText = successJob.script.join(' ').toLowerCase();

      expect(scriptText).toMatch(/success|completed|finished|live/);
      expect(scriptText).toMatch(/🎉|✅|📊|🚀/);
    });

    it('failure notification should contain helpful error information', () => {
      const failureJob = ciConfig['notify:failure'];
      const scriptText = failureJob.script.join(' ').toLowerCase();

      expect(scriptText).toMatch(/failed|error|check/);
      expect(scriptText).toMatch(/❌|🔍|📋/);
    });

    it('notifications should include relevant CI/CD variables', () => {
      const failureJob = ciConfig['notify:failure'];
      const scriptText = failureJob.script.join(' ');

      // В GitLab 11.11.3 некоторые переменные могут быть недоступны
      expect(scriptText).toMatch(/branch|job|triggered/i);
    });
  });
});

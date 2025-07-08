import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';

describe('GitLab CI/CD Stages Configuration', () => {
  let ciConfig: any;

  beforeAll(() => {
    const ciFilePath = path.join(process.cwd(), '.gitlab-ci.yml');
    const ciFileContent = fs.readFileSync(ciFilePath, 'utf8');
    ciConfig = yaml.load(ciFileContent);
  });

  describe('Stage Order and Dependencies', () => {
    it('should have stages in correct order', () => {
      const expectedOrder = ['install', 'lint', 'test', 'build', 'deploy', 'notify'];
      expect(ciConfig.stages).toEqual(expectedOrder);
    });

    it('should have install stage first without dependencies', () => {
      const installJob = ciConfig.install;
      expect(installJob.stage).toBe('install');
      expect(installJob.dependencies).toBeUndefined();
    });

    it('lint stage should depend on install', () => {
      const lintJob = ciConfig.lint;
      expect(lintJob.stage).toBe('lint');
      expect(lintJob.dependencies).toEqual(['install']);
    });

    it('test stage jobs should depend on install', () => {
      const unitTestJob = ciConfig['test:unit'];
      const integrationTestJob = ciConfig['test:integration'];
      const e2eTestJob = ciConfig['test:e2e'];

      expect(unitTestJob.dependencies).toEqual(['install']);
      expect(integrationTestJob.dependencies).toEqual(['install']);
      expect(e2eTestJob.dependencies).toEqual(['install']);
    });

    it('build stage should depend on install', () => {
      const buildJob = ciConfig.build;
      expect(buildJob.stage).toBe('build');
      expect(buildJob.dependencies).toEqual(['install']);
    });

    it('deploy stage should depend on build', () => {
      const deployJob = ciConfig['deploy:production'];
      expect(deployJob.stage).toBe('deploy');
      expect(deployJob.dependencies).toEqual(['build']);
    });

    it('notify stages should depend on deploy', () => {
      const successJob = ciConfig['notify:success'];
      const failureJob = ciConfig['notify:failure'];

      expect(successJob.dependencies).toEqual(['deploy:production']);
      // failure job не имеет dependencies, так как должно запускаться при any failure
      expect(failureJob.dependencies).toBeUndefined();
    });
  });

  describe('Parallel Execution', () => {
    it('test jobs should be able to run in parallel', () => {
      const unitTestJob = ciConfig['test:unit'];
      const integrationTestJob = ciConfig['test:integration'];
      const e2eTestJob = ciConfig['test:e2e'];

      // Все тесты в одной стадии с одинаковыми dependencies могут выполняться параллельно
      expect(unitTestJob.stage).toBe('test');
      expect(integrationTestJob.stage).toBe('test');
      expect(e2eTestJob.stage).toBe('test');

      expect(unitTestJob.dependencies).toEqual(['install']);
      expect(integrationTestJob.dependencies).toEqual(['install']);
      expect(e2eTestJob.dependencies).toEqual(['install']);
    });
  });

  describe('Branch Restrictions', () => {
    it('deploy should only run on main branch', () => {
      const deployJob = ciConfig['deploy:production'];
      expect(deployJob.only).toEqual(['main']);
    });

    it('notification jobs should only run on main branch', () => {
      const successJob = ciConfig['notify:success'];
      const failureJob = ciConfig['notify:failure'];

      expect(successJob.only).toEqual(['main']);
      expect(failureJob.only).toEqual(['main']);
    });

    it('test jobs should run on all branches', () => {
      const unitTestJob = ciConfig['test:unit'];
      const integrationTestJob = ciConfig['test:integration'];
      const e2eTestJob = ciConfig['test:e2e'];

      // Отсутствие only означает выполнение на всех ветках
      expect(unitTestJob.only).toBeUndefined();
      expect(integrationTestJob.only).toBeUndefined();
      expect(e2eTestJob.only).toBeUndefined();
    });
  });

  describe('Job When Conditions', () => {
    it('success notification should run on success', () => {
      const successJob = ciConfig['notify:success'];
      expect(successJob.when).toBe('on_success');
    });

    it('failure notification should run on failure', () => {
      const failureJob = ciConfig['notify:failure'];
      expect(failureJob.when).toBe('on_failure');
      expect(failureJob.allow_failure).toBe(true);
    });

    it('regular jobs should run by default (when not specified)', () => {
      const installJob = ciConfig.install;
      const lintJob = ciConfig.lint;
      const buildJob = ciConfig.build;

      expect(installJob.when).toBeUndefined();
      expect(lintJob.when).toBeUndefined();
      expect(buildJob.when).toBeUndefined();
    });
  });

  describe('Artifacts and Caching', () => {
    it('install job should produce node_modules artifact', () => {
      const installJob = ciConfig.install;
      expect(installJob.artifacts.paths).toContain('node_modules/');
      expect(installJob.artifacts.expire_in).toBe('1 hour');
    });

    it('build job should produce build artifacts', () => {
      const buildJob = ciConfig.build;
      expect(buildJob.artifacts.paths).toContain('.next/');
      expect(buildJob.artifacts.expire_in).toBe('1 day');
    });

    it('test jobs should produce test artifacts', () => {
      const unitTestJob = ciConfig['test:unit'];
      const integrationTestJob = ciConfig['test:integration'];
      const e2eTestJob = ciConfig['test:e2e'];

      expect(unitTestJob.artifacts.expire_in).toBe('1 day');
      expect(integrationTestJob.artifacts.expire_in).toBe('1 day');
      expect(e2eTestJob.artifacts.expire_in).toBe('1 day');
    });
  });
});

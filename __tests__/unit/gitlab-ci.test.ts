import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';

describe('GitLab CI/CD Configuration', () => {
  let ciConfig: any;

  beforeAll(() => {
    const ciFilePath = path.join(process.cwd(), '.gitlab-ci.yml');
    const ciFileContent = fs.readFileSync(ciFilePath, 'utf8');
    ciConfig = yaml.load(ciFileContent);
  });

  it('should have correct image configuration', () => {
    expect(ciConfig.image).toBe('node:20');
  });

  it('should define all required stages', () => {
    const expectedStages = ['install', 'lint', 'test', 'build', 'deploy', 'notify'];
    expect(ciConfig.stages).toEqual(expectedStages);
  });

  describe('Install job', () => {
    it('should be configured correctly', () => {
      const installJob = ciConfig.install;
      expect(installJob.stage).toBe('install');
      expect(installJob.script).toContain('yarn install --frozen-lockfile');
      expect(installJob.artifacts.paths).toContain('node_modules/');
      expect(installJob.artifacts.expire_in).toBe('1 hour');
    });
  });

  describe('Lint job', () => {
    it('should depend on install job', () => {
      const lintJob = ciConfig.lint;
      expect(lintJob.dependencies).toContain('install');
    });

    it('should run linting commands', () => {
      const lintJob = ciConfig.lint;
      expect(lintJob.script).toContain('yarn lint');
      expect(lintJob.script).toContain('yarn prettier:check');
      expect(lintJob.script).toContain('yarn typecheck');
    });
  });

  describe('Test jobs', () => {
    it('should have unit test job configured', () => {
      const unitTestJob = ciConfig['test:unit'];
      expect(unitTestJob.stage).toBe('test');
      expect(unitTestJob.dependencies).toContain('install');
      expect(unitTestJob.script).toContain('yarn test:unit');
      expect(unitTestJob.coverage).toBeDefined();
    });

    it('should have integration test job configured', () => {
      const integrationTestJob = ciConfig['test:integration'];
      expect(integrationTestJob.stage).toBe('test');
      expect(integrationTestJob.dependencies).toContain('install');
      expect(integrationTestJob.script).toContain('yarn test:integration');
    });

    it('should have e2e test job configured', () => {
      const e2eTestJob = ciConfig['test:e2e'];
      expect(e2eTestJob.stage).toBe('test');
      expect(e2eTestJob.dependencies).toContain('install');
      expect(e2eTestJob.image).toBe('mcr.microsoft.com/playwright:v1.52.0-noble');
      expect(e2eTestJob.script).toContain('yarn test:e2e:docker');
    });
  });

  describe('Build job', () => {
    it('should be configured correctly', () => {
      const buildJob = ciConfig.build;
      expect(buildJob.stage).toBe('build');
      expect(buildJob.dependencies).toContain('install');
      expect(buildJob.script).toContain('yarn build');
      expect(buildJob.artifacts.paths).toContain('.next/');
    });
  });

  describe('Deploy job', () => {
    it('should only run on main branch', () => {
      const deployJob = ciConfig['deploy:production'];
      expect(deployJob.only).toContain('main');
    });

    it('should depend on build job', () => {
      const deployJob = ciConfig['deploy:production'];
      expect(deployJob.dependencies).toContain('build');
    });
  });

  describe('Notification jobs', () => {
    it('should have success notification job', () => {
      const successJob = ciConfig['notify:success'];
      expect(successJob.stage).toBe('notify');
      expect(successJob.when).toBe('on_success');
      expect(successJob.dependencies).toContain('deploy:production');
      expect(successJob.only).toContain('main');
    });

    it('should have failure notification job', () => {
      const failureJob = ciConfig['notify:failure'];
      expect(failureJob.stage).toBe('notify');
      expect(failureJob.when).toBe('on_failure');
      expect(failureJob.allow_failure).toBe(true);
      expect(failureJob.only).toContain('main');
    });
  });
});

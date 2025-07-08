import { readFileSync } from 'fs';
import { describe, expect, it } from '@jest/globals';
import { load } from 'js-yaml';

describe('GitLab CI/CD Deployment Configuration', () => {
  let gitlabCiConfig: any;

  beforeAll(() => {
    const configContent = readFileSync('.gitlab-ci.yml', 'utf-8');
    gitlabCiConfig = load(configContent);
  });

  describe('Task 11.4: Master Branch Deploy Configuration', () => {
    it('should have deploy:production job for master branch', () => {
      expect(gitlabCiConfig).toHaveProperty('deploy:production');
      const deployJob = gitlabCiConfig['deploy:production'];

      expect(deployJob.stage).toBe('deploy');
      expect(deployJob.only).toContain('main');
    });

    it('should use Docker service in deploy:production job', () => {
      const deployJob = gitlabCiConfig['deploy:production'];

      expect(deployJob.image).toBe('docker:latest');
      expect(deployJob.services).toContain('docker:dind');
    });

    it('should build and run Docker container in production deploy', () => {
      const deployJob = gitlabCiConfig['deploy:production'];

      expect(deployJob.script).toEqual(
        expect.arrayContaining([
          expect.stringMatching(/docker build.*ai-release-notes/),
          expect.stringMatching(/docker run.*-p.*:3000.*ai-release-notes/),
        ])
      );
    });

    it('should configure production environment with correct URL', () => {
      const deployJob = gitlabCiConfig['deploy:production'];

      expect(deployJob.environment).toEqual({
        name: 'production',
        url: expect.stringMatching(/^https?:\/\/.*:\d+$/),
      });
    });

    it('should have proper environment variables for Docker', () => {
      const deployJob = gitlabCiConfig['deploy:production'];

      expect(deployJob.variables).toEqual(
        expect.objectContaining({
          DOCKER_DRIVER: 'overlay2',
          DOCKER_TLS_CERTDIR: '/certs',
        })
      );
    });

    it('should configure health check for deployed container', () => {
      const deployJob = gitlabCiConfig['deploy:production'];

      expect(deployJob.script).toEqual(
        expect.arrayContaining([expect.stringMatching(/curl.*health/)])
      );
    });
  });

  describe('Task 11.5: Feature Branch Deploy Configuration', () => {
    it('should have deploy:feature job for feature branches', () => {
      expect(gitlabCiConfig).toHaveProperty('deploy:feature');
      const deployJob = gitlabCiConfig['deploy:feature'];

      expect(deployJob.stage).toBe('deploy');
      expect(deployJob.except).toContain('main');
    });

    it('should use Docker service in deploy:feature job', () => {
      const deployJob = gitlabCiConfig['deploy:feature'];

      expect(deployJob.image).toBe('docker:latest');
      expect(deployJob.services).toContain('docker:dind');
    });

    it('should build and run Docker container with dynamic port for feature deploy', () => {
      const deployJob = gitlabCiConfig['deploy:feature'];

      expect(deployJob.script).toEqual(
        expect.arrayContaining([
          expect.stringMatching(/FEATURE_PORT.*CI_PIPELINE_ID/),
          expect.stringMatching(/docker build.*ai-release-notes-feature/),
          expect.stringMatching(/docker run.*-p.*\$FEATURE_PORT:3000/),
        ])
      );
    });

    it('should configure dynamic environment for feature branches', () => {
      const deployJob = gitlabCiConfig['deploy:feature'];

      expect(deployJob.environment).toEqual({
        name: 'feature/$CI_COMMIT_REF_SLUG',
        url: expect.stringMatching(/\$CI_ENVIRONMENT_URL/),
        on_stop: 'stop:feature',
      });
    });

    it('should have manual trigger option', () => {
      const deployJob = gitlabCiConfig['deploy:feature'];

      expect(deployJob.when).toBe('manual');
      expect(deployJob.allow_failure).toBe(false);
    });

    it('should have stop job for feature environments', () => {
      expect(gitlabCiConfig).toHaveProperty('stop:feature');
      const stopJob = gitlabCiConfig['stop:feature'];

      expect(stopJob.stage).toBe('deploy');
      expect(stopJob.when).toBe('manual');
      expect(stopJob.environment).toEqual({
        name: 'feature/$CI_COMMIT_REF_SLUG',
        action: 'stop',
      });
    });

    it('should cleanup old containers in stop job', () => {
      const stopJob = gitlabCiConfig['stop:feature'];

      expect(stopJob.script).toEqual(
        expect.arrayContaining([
          expect.stringMatching(/docker stop.*ai-release-notes-feature/),
          expect.stringMatching(/docker rm.*ai-release-notes-feature/),
        ])
      );
    });

    it('should have proper environment variables for feature deployment', () => {
      const deployJob = gitlabCiConfig['deploy:feature'];

      expect(deployJob.variables).toEqual(
        expect.objectContaining({
          DOCKER_DRIVER: 'overlay2',
          DOCKER_TLS_CERTDIR: '/certs',
          FEATURE_PORT_BASE: '3100',
        })
      );
    });
  });

  describe('Task 11.4 & 11.5: Common Deploy Requirements', () => {
    it('should have build stage dependency for both deploy jobs', () => {
      const prodDeploy = gitlabCiConfig['deploy:production'];
      const featureDeploy = gitlabCiConfig['deploy:feature'];

      expect(prodDeploy.dependencies).toContain('build');
      expect(featureDeploy.dependencies).toContain('build');
    });

    it('should have proper tagging for runner selection', () => {
      const prodDeploy = gitlabCiConfig['deploy:production'];
      const featureDeploy = gitlabCiConfig['deploy:feature'];

      expect(prodDeploy.tags).toEqual(['linux', 'docker']);
      expect(featureDeploy.tags).toEqual(['linux', 'docker']);
    });

    it('should include logging for deployment status', () => {
      const prodDeploy = gitlabCiConfig['deploy:production'];
      const featureDeploy = gitlabCiConfig['deploy:feature'];

      expect(prodDeploy.script).toEqual(
        expect.arrayContaining([expect.stringMatching(/echo.*Deploying/)])
      );
      expect(featureDeploy.script).toEqual(
        expect.arrayContaining([expect.stringMatching(/echo.*Deploying/)])
      );
    });
  });
});

import { GitLabModule } from '../../../app/api/gitlab';
import { GitLabConfig } from '../../../app/api/gitlab/types';
import { ConsoleLogger } from '../../../app/api/gitlab/client/Logger';

describe('GitLabModule', () => {
    let config: GitLabConfig;
    let logger: ConsoleLogger;

    beforeEach(() => {
        config = {
            host: 'https://gitlab.example.com',
            token: 'test-token',
            rateLimit: { requests: 10, period: 1000 },
            retry: { attempts: 2, delay: 100 }
        };
        logger = new ConsoleLogger();
    });

    describe('singleton pattern', () => {
        it('should return same instance', () => {
            const instance1 = GitLabModule.getInstance();
            const instance2 = GitLabModule.getInstance();

            expect(instance1).toBe(instance2);
        });
    });

    describe('basic functionality', () => {
        let module: any;

        beforeEach(() => {
            module = GitLabModule.getInstance();
            module.initialize(config, logger);
        });

        it('should initialize successfully', () => {
            expect(module.isInitialized).toBe(true);
        });

        it('should provide access to services after initialization', () => {
            expect(module.mergeRequests).toBeDefined();
            expect(module.milestones).toBeDefined();
        });
    });
});

import { Logger } from '../types';

/**
 * Simple console logger for GitLab API
 */
export class ConsoleLogger implements Logger {
    constructor(private readonly prefix = '[GitLab API]') {}

    debug(message: string, ...args: unknown[]): void {
        if (process.env.NODE_ENV === 'development') {
            console.debug(`${this.prefix} ${message}`, ...args);
        }
    }

    info(message: string, ...args: unknown[]): void {
        console.info(`${this.prefix} ${message}`, ...args);
    }

    warn(message: string, ...args: unknown[]): void {
        console.warn(`${this.prefix} ${message}`, ...args);
    }

    error(message: string, ...args: unknown[]): void {
        console.error(`${this.prefix} ${message}`, ...args);
    }
}

/**
 * Silent logger for testing
 */
export class SilentLogger implements Logger {
    debug(): void {}
    info(): void {}
    warn(): void {}
    error(): void {}
}

export const defaultLogger = new ConsoleLogger();

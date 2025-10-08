// GitLab API Types - Simplified & Improved

import { Types } from "@gitbeaker/node";

// ===== Configuration =====

/** Конфигурация для GitLab API */
export interface GitLabConfig {
    /** Адрес сервера */
    host: string;
    /** Токен для доступа к  API */
    token: string;
    /** Лимит запросов */
    rateLimit?: {
        /** Количество запросов */
        requests: number;
        /** Период в миллисекундах */
        period: number;
    };
    /** Максимальное количество попыток */
    retry?: {
        /** Максимальное количество попыток */
        attempts: number;
        /** Задержка в миллисекундах */
        delay: number;
    };
}

/** Состояние MR */
export enum MergeRequestState {
    Opened = 'opened',
    Closed = 'closed',
    Merged = 'merged',
}

/** Сортировка по полю MR */
export enum MergeRequestOrderBy {
    CreatedAt = 'created_at',
    UpdatedAt = 'updated_at',
}

/** Сортировка MR */
export enum MergeRequestSort {
    Asc = 'asc',
    Desc = 'desc',
}
/** Запрос на получение MR */
export interface MergeRequestQuery {
    /** ID проекта */
    projectId: string | number;
    state?: MergeRequestState;
    /** Метки */
    labels?: string[];
    /** Милистон */
    milestone?: string;
    /** Дата создания после */
    createdAfter?: Date;
    /** Дата обновления после */
    updatedAfter?: Date;
    /** Сортировка по полю */
    orderBy?: MergeRequestOrderBy;
    /** Сортировка */
    sort?: MergeRequestSort;
    /** Количество запросов на странице */
    perPage?: number;
    /** Максимальное количество страниц */
    maxPages?: number;
}

/** Запрос на получение милстонов */
export interface MilestoneQuery {
    /** ID проекта */
    projectId: string | number;
    /** Состояние */
    state?: MergeRequestState.Opened | MergeRequestState.Closed;
    /** Количество запросов на странице */
    perPage?: number;
    /** Страница */
    page?: number;
}

/** Настройки фильтрации */
export interface FilterSettings {
    /** Исключенные метки */
    excludedLabels?: string[];
    /** Исключенные подстроки */
    excludedSubstrings?: string[];
    /** Исключенные авторы (username) */
    excludedAuthors?: string[];
    /** Исключенные assignee (username) */
    excludedAssignees?: string[];
    /** Исключенные reviewer (username) */
    excludedReviewers?: string[];
    /** Минимальная дата создания (ISO string) */
    createdAfter?: string;
    /** Максимальная дата создания (ISO string) */
    createdBefore?: string;
    /** Минимальная дата обновления (ISO string) */
    updatedAfter?: string;
    /** Максимальная дата обновления (ISO string) */
    updatedBefore?: string;
    /** Учитывать регистр */
    caseSensitive?: boolean;
}

// ===== Result Types =====
/** Результат запроса на получение MR */
export interface MergeRequestResult {
    /** MR */
    items: Types.MergeRequestSchema[];
    /** Суммария */
    summary: {
        /** Общее количество */
        total: number;
        /** Открытых */
        opened: number;
        /** Закрытых */
        closed: number;
        /** Слитых */
        merged: number;
        /** Отфильтрованных */
        filtered: number;
    };
    /** Пагинация */
    pagination: {
        /** Текущая страница */
        currentPage: number;
        /** Общее количество страниц */
        totalPages: number;
        /** Общее количество элементов */
        totalItems: number;
        /** Есть ли следующая страница */
        hasMore: boolean;
    };
}

/** Результат запроса на получение милстонов */
export interface MilestoneResult {
    /** Милстоны */
    items: Types.MilestoneSchema[];
    /** Суммария */
    summary: {
        /** Общее количество */
        total: number;
        /** Открытых */
        active: number;
        /** Закрытых */
        closed: number;
    };
}

// ===== Error Types =====
export class GitLabApiError extends Error {
    constructor(
        message: string,
        public readonly operation: string,
        public readonly statusCode?: number,
        public readonly originalError?: unknown
    ) {
        super(message);
        this.name = 'GitLabApiError';
    }

    static fromError(error: unknown, operation: string): GitLabApiError {
        if (error instanceof GitLabApiError) return error;
        
        const message = error instanceof Error ? error.message : String(error);
        const statusCode = (error as any)?.response?.status;
        
        return new GitLabApiError(message, operation, statusCode, error);
    }
}

// ===== Logger Interface =====
export interface Logger {
    debug(message: string, ...args: unknown[]): void;
    info(message: string, ...args: unknown[]): void;
    warn(message: string, ...args: unknown[]): void;
    error(message: string, ...args: unknown[]): void;
}

// ===== Utility Types =====
export type MergeRequest = Types.MergeRequestSchema;
export type Milestone = Types.MilestoneSchema;

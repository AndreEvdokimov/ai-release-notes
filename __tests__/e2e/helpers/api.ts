import { expect, Page } from "@playwright/test";
import { IOptionalSettings, IRequiredSettings } from "./initialSetupPage";

export class Api {
    readonly page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    public async SaveProjectSettings(settings: IOptionalSettings | IRequiredSettings) {
        const request = this.page.request;

        const res = await request.post('api/settings', {
            data: settings,
        });

        expect(res.ok()).toBeTruthy();
    }

    public async CheckProjectSettings(expectedSettings: IOptionalSettings & Partial<IRequiredSettings>) {
        const request = this.page.request;

        const res = await request.get('api/settings');

        expect(res.ok()).toBeTruthy();

        const { settings } = await res.json();

        expect(settings).toBeDefined();

        if (expectedSettings.llmUrl !== undefined) {
            expect(settings?.ollamaUrl).toBeDefined(); // TODO: ЗАМЕНИТЬ НА LlmUrl после исправления схемы БД
            expect(settings?.ollamaUrl).toBe(expectedSettings.llmUrl);
        }
        if (expectedSettings.projectId !== undefined) {
            expect(settings.gitlabProjectId).toBeDefined(); // TODO: ЗАМЕНИТЬ НА ProjectId после исправления схемы БД
            expect(settings.gitlabProjectId).toEqual(expectedSettings.projectId);

            // expect(settings.ProjectId).toBeDefined();
            // expect(settings.ProjectId).toEqual(expectedSettings.ProjectId);
        }
        if (expectedSettings.excludedLabels !== undefined) {
            expect(settings.excludedLabels).toBeDefined();
            expect(settings.excludedLabels).toEqual(expectedSettings.excludedLabels);
        }
        if (expectedSettings.excludedSubstrings !== undefined) {
            expect(settings.excludedSubstrings).toBeDefined();
            expect(settings.excludedSubstrings).toEqual(expectedSettings.excludedSubstrings);
        }
        if (expectedSettings.llmModel !== undefined) {
            expect(settings.llmModel).toBeDefined();
            expect(settings.llmModel).toEqual(expectedSettings.llmModel);
        }
        if (expectedSettings.publishUrl !== undefined) {
            expect(settings.publishUrl).toBeDefined();
            expect(settings.publishPasswordOrToken).toEqual(expectedSettings.publishPasswordOrToken);
        }
        if (expectedSettings.publishUrl !== undefined) {
            expect(settings.publishUrl).toBeDefined();
            expect(settings.publishUrl).toEqual(expectedSettings.publishUrl);
        }
        if (expectedSettings.publishUser !== undefined) {
            expect(settings.publishUser).toBeDefined();
            expect(settings.publishUser).toEqual(expectedSettings.publishUser);
        }
    }
}
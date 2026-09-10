import { expect, Locator, Page } from "@playwright/test";

export enum SettingsPageField {
    gitlabIdField,
    llmUrlField,
    llmModelField,
    excludedLabelsField,
    excludedSubstringsField,
    publishUrlField,
    publishUserField,
    publishPasswordOrTokenField,
}

export interface IOptionalSettings {
    readonly llmModel?: string;
    readonly excludedLabels?: string;
    readonly excludedSubstrings?: string;    
    readonly publishUrl?: string;
    readonly publishUser?: string;
    readonly publishPasswordOrToken?: string;    
}

export interface IRequiredSettings {
    readonly projectId: string;
    readonly llmUrl: string;
}

export class initialSetupPage {
    // Основные настройки
    readonly gitlabIdField: Locator;
    readonly llmUrlField: Locator;
    readonly llmModelField: Locator;
    // Настройки фильтров
    readonly excludedLabelsField: Locator;
    readonly excludedSubstringsField: Locator;
    // Публикация ReleaseNotes
    readonly publishUrlField: Locator;
    readonly publishUserField: Locator;
    readonly publishPasswordOrTokenField: Locator;
    // Кнопки
    readonly toMilestonesBtn: Locator;
    readonly updateStageListBtn: Locator;
    readonly saveSettingsBtn: Locator;

    readonly page: Page;

    constructor(page: Page) {
        this.page = page;

        this.gitlabIdField = page.getByTestId('projectId-textfield');
        this.llmUrlField = page.getByTestId('llm-url-textfield');
        this.llmModelField = page.getByTestId('llm-model-textfield');
        
        this.excludedLabelsField = page.getByTestId('excluded-labels-textfield');
        this.excludedSubstringsField = page.getByTestId('excluded-substrings-textfield');
        
        this.publishUrlField = page.getByTestId('publish-url-textfield');
        this.publishUserField = page.getByTestId('publish-username-textfield');
        this.publishPasswordOrTokenField = page.getByTestId('publish-password-textfield');
        
        this.toMilestonesBtn = page.getByTestId('back-to-milestones-btn');
        this.updateStageListBtn = page.getByTestId('update-list-stage-btn');
        this.saveSettingsBtn = page.getByTestId('save-settings-btn');
    }

    public async goTo() {
        const url = '/setup';
        await this.page.goto(url);
        await expect(this.page).toHaveURL(url);
        await expect(this.page.getByRole('heading', { name: 'Настройка проекта' })).toBeVisible();
    }

    public async fillProjectId(id: string) {
        await this.gitlabIdField.clear();
        await this.gitlabIdField.fill(id);
    }

    public async fillLlmUrl(url: string) {
        await this.llmUrlField.clear();
        await this.llmUrlField.fill(url);
    }

    public async fillRequired(settings: IRequiredSettings) {
        await this.fillProjectId(settings.projectId)
        await this.fillLlmUrl(settings.llmUrl);
    }

    public async fillOptional(options: IOptionalSettings) {
        if (options.llmModel !== undefined) {
            await this.llmModelField.clear()
            await this.llmModelField.fill(options.llmModel);
            await expect(this.llmModelField).toHaveValue(options.llmModel);
        };
        if (options.excludedLabels !== undefined) {
            await this.excludedLabelsField.clear()
            await this.excludedLabelsField.fill(options.excludedLabels)
            await expect(this.excludedLabelsField).toHaveValue(options.excludedLabels);
        };
        if (options.excludedSubstrings !== undefined) {
            await this.excludedSubstringsField.clear()
            await this.excludedSubstringsField.fill(options.excludedSubstrings);
            await expect(this.excludedSubstringsField).toHaveValue(options.excludedSubstrings);
        };
        if (options.publishUrl !== undefined) {
            await this.publishUrlField.clear()
            await this.publishUrlField.fill(options.publishUrl)
            await expect(this.publishUrlField).toHaveValue(options.publishUrl);
        };
        if (options.publishUser !== undefined) {
            await this.publishUserField.clear()
            await this.publishUserField.fill(options.publishUser)
            await expect(this.publishUserField).toHaveValue(options.publishUser);
        };
        if (options.publishPasswordOrToken !== undefined) {
            await this.publishPasswordOrTokenField.clear()
            await this.publishPasswordOrTokenField.fill(options.publishPasswordOrToken)
            await expect(this.publishPasswordOrTokenField).toHaveValue(options.publishPasswordOrToken);
        };
    }

    public async clearFields(field: SettingsPageField | SettingsPageField[]) {
        const fields: Record<SettingsPageField, Locator> = {
            [SettingsPageField.excludedLabelsField]: this.excludedLabelsField,
            [SettingsPageField.excludedSubstringsField]: this.excludedSubstringsField,
            [SettingsPageField.gitlabIdField]: this.gitlabIdField,
            [SettingsPageField.llmModelField]: this.llmModelField,
            [SettingsPageField.llmUrlField]: this.llmUrlField,
            [SettingsPageField.publishPasswordOrTokenField]: this.publishPasswordOrTokenField,
            [SettingsPageField.publishUrlField]: this.publishUrlField,
            [SettingsPageField.publishUserField]: this.publishUserField,
        }
        
        const fieldsArr = Array.isArray(field) ? field : [field];

        for (const key of fieldsArr) {
            await fields[key].clear();
        }
    }

    public async checkFields(expectedSettings: IOptionalSettings & Partial<IRequiredSettings>) {
        if (expectedSettings.projectId !== undefined) {
            await expect(this.gitlabIdField).toHaveValue(expectedSettings.projectId);
        };
        if (expectedSettings.llmUrl !== undefined) {
            await expect(this.llmUrlField).toHaveValue(expectedSettings.llmUrl);
        };
        if (expectedSettings.llmModel !== undefined) {
            await expect(this.llmModelField).toHaveValue(expectedSettings.llmModel);
        };
        if (expectedSettings.excludedLabels !== undefined) {
            await expect(this.excludedLabelsField).toHaveValue(expectedSettings.excludedLabels);
        };
        if (expectedSettings.excludedSubstrings !== undefined) {
            await expect(this.excludedSubstringsField).toHaveValue(expectedSettings.excludedSubstrings);
        };
        if (expectedSettings.publishUrl !== undefined) {
            await expect(this.publishUrlField).toHaveValue(expectedSettings.publishUrl);
        };
        if (expectedSettings.publishUser !== undefined) {
            await expect(this.publishUserField).toHaveValue(expectedSettings.publishUser);
        };
        if (expectedSettings.publishPasswordOrToken !== undefined) {
            await expect(this.publishPasswordOrTokenField).toHaveValue(expectedSettings.publishPasswordOrToken);
        };
    }

    public async Save() {
        await this.saveSettingsBtn.click();
    }

    public async UpdateStageList() {
        await this.updateStageListBtn.click();
    }

    public async ToMilestones() {
        await this.toMilestonesBtn.click();
    }
}
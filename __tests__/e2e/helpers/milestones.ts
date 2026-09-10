import { Locator, Page } from "@playwright/test";

// TODO
export class milestones {
    readonly updateBtn: Locator;
    readonly filterFiled: Locator;

    constructor(page: Page) {
        this.updateBtn = page.getByTestId("");
        this.filterFiled = page.getByTestId("");
    }
}
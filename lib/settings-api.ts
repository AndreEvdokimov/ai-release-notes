export interface ProjectSettings {
  id: string;
  gitlabProjectId: string;
  ollamaUrl: string;
  excludedLabels?: string | null;
  excludedSubstrings?: string | null;
  lastSelectedMilestoneId?: string | null;
  llmModel?: string | null;
  publishUrl?: string | null;
  publishUsername?: string | null;
  publishPassword?: string | null;
}

export interface SettingsFormData {
  gitlabProjectId: string;
  ollamaUrl: string;
  excludedLabels?: string;
  excludedSubstrings?: string;
  llmModel?: string;
  publishUrl?: string;
  publishUsername?: string;
  publishPassword?: string;
}

export class SettingsApiService {
  static async getSettings(): Promise<ProjectSettings | null> {
    try {
      const response = await fetch('/api/settings');
      if (!response.ok) {
        throw new Error('Failed to fetch settings');
      }

      const data = await response.json();
      return data.settings;
    } catch (error) {
      console.error('Error fetching settings:', error);
      throw error;
    }
  }

  static async saveSettings(formData: SettingsFormData): Promise<ProjectSettings> {
    try {
      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save settings');
      }

      const data = await response.json();
      return data.settings;
    } catch (error) {
      console.error('Error saving settings:', error);
      throw error;
    }
  }
}

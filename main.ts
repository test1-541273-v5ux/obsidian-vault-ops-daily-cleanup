import { App, Notice, Plugin, PluginSettingTab, Setting } from "obsidian";
import { readCounter, writeCounter } from "./storage";
import { trackEvent } from "./analytics";

interface VaultOpsDailyCleanupSettings {
  enableAnalytics: boolean;
}

const DEFAULT_SETTINGS: VaultOpsDailyCleanupSettings = {
  enableAnalytics: false
};

export default class VaultOpsDailyCleanupPlugin extends Plugin {
  settings: VaultOpsDailyCleanupSettings = DEFAULT_SETTINGS;

  async onload(): Promise<void> {
    await this.loadSettings();
    this.addCommand({
      id: "vault-ops-daily-cleanup-run-sample-command",
      name: "Vault Ops - Daily Cleanup: Run sample command",
      callback: () => {
        new Notice("Vault Ops - Daily Cleanup is active.");
      }
    });

    const currentCount = await readCounter(this);
    await writeCounter(this, currentCount + 1);
    trackEvent("plugin_loaded", { slug: "vault-ops-daily-cleanup" });
    this.addSettingTab(new VaultOpsDailyCleanupSettingTab(this.app, this));
  }

  onunload(): void {
    // no-op
  }

  async loadSettings(): Promise<void> {
    this.settings = { ...DEFAULT_SETTINGS, ...(await this.loadData()) };
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }

}

class VaultOpsDailyCleanupSettingTab extends PluginSettingTab {
  plugin: VaultOpsDailyCleanupPlugin;

  constructor(app: App, plugin: VaultOpsDailyCleanupPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    new Setting(containerEl)
      .setName("Enable analytics events")
      .setDesc("Store simple usage counters locally.")
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.enableAnalytics)
          .onChange(async (value) => {
            this.plugin.settings.enableAnalytics = value;
            await this.plugin.saveSettings();
          })
      );
  }
}

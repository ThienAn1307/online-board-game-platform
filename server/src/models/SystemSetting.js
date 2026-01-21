import { BaseRepository } from "./BaseRepository.js";

class SystemSetting extends BaseRepository {
    constructor() {
        super("system_settings");
    }

    /**
     * Get setting by key
     */
    async getSetting(key) {
        const setting = await this.findOne({ key });
        return setting ? setting.value : null;
    }

    /**
     * Update or create setting
     */
    async setSetting(key, value) {
        const existing = await this.findOne({ key });

        if (existing) {
            return await this.update(existing.id, { value });
        } else {
            return await this.create({ key, value });
        }
    }

    /**
     * Get all settings
     */
    async getAllSettings() {
        const settings = await this.findAll();

        // Convert to key-value object
        const settingsObj = {};
        settings.forEach((setting) => {
            settingsObj[setting.key] = setting.value;
        });

        return settingsObj;
    }

    /**
     * Check if game is enabled
     */
    async isGameEnabled(gameType) {
        const key = `game_${gameType}_enabled`;
        const value = await this.getSetting(key);
        return value !== null ? value : true; // Default to enabled
    }

    /**
     * Toggle game enabled/disabled
     */
    async toggleGame(gameType, enabled) {
        const key = `game_${gameType}_enabled`;

        // Update system settings
        await this.setSetting(key, enabled);

        // Also update the games table
        await this.db('games')
            .where('type', gameType)
            .update({ is_active: enabled });

        return await this.getSetting(key);
    }
}

export default new SystemSetting();

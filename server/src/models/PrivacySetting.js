import knex from '../db/connection.js';

/**
 * PrivacySetting Model
 * Manages user privacy settings for profile fields
 */
class PrivacySetting {
    /**
     * Get privacy settings for a user
     */
    static async findByUserId(userId) {
        const settings = await knex('user_privacy_settings')
            .where('user_id', userId)
            .first();

        return settings;
    }

    /**
     * Update privacy settings for a user
     */
    static async update(userId, updates) {
        const allowedFields = [
            'email_privacy',
            'phone_privacy',
            'birth_date_privacy',
            'location_privacy',
            'bio_privacy',
            'friends_list_privacy',
            'achievements_privacy'
        ];

        const filteredUpdates = {};
        for (const field of allowedFields) {
            if (updates[field] !== undefined) {
                // Validate privacy level
                if (!['public', 'friends', 'private'].includes(updates[field])) {
                    throw new Error(`Invalid privacy level for ${field}: ${updates[field]}`);
                }
                filteredUpdates[field] = updates[field];
            }
        }

        if (Object.keys(filteredUpdates).length === 0) {
            throw new Error('No valid privacy settings to update');
        }

        filteredUpdates.updated_at = new Date();

        const [updated] = await knex('user_privacy_settings')
            .where('user_id', userId)
            .update(filteredUpdates)
            .returning('*');

        return updated;
    }

    /**
     * Get default privacy settings
     */
    static getDefaults() {
        return {
            email_privacy: 'private',
            phone_privacy: 'private',
            birth_date_privacy: 'private',
            location_privacy: 'public',
            bio_privacy: 'public',
            friends_list_privacy: 'friends',
            achievements_privacy: 'public'
        };
    }
}

export default PrivacySetting;

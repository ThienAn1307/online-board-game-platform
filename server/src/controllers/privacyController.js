import PrivacySetting from '../models/PrivacySetting.js';
import User from '../models/User.js';

/**
 * Get privacy settings for a user
 * Only the user themselves can view their privacy settings
 */
export async function getPrivacySettings(req, res, next) {
    try {
        const { id } = req.params;

        // Users can only view their own privacy settings
        if (req.user.id !== parseInt(id)) {
            return res.status(403).json({ error: 'You can only view your own privacy settings' });
        }

        // Verify user exists
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Get privacy settings
        const settings = await PrivacySetting.findByUserId(id);

        if (!settings) {
            // If no settings found (shouldn't happen with trigger), return defaults
            return res.json(PrivacySetting.getDefaults());
        }

        res.json(settings);
    } catch (error) {
        next(error);
    }
}

/**
 * Update privacy settings for a user
 * Only the user themselves can update their privacy settings
 */
export async function updatePrivacySettings(req, res, next) {
    try {
        const { id } = req.params;
        const updates = req.body;

        // Users can only update their own privacy settings
        if (req.user.id !== parseInt(id)) {
            return res.status(403).json({ error: 'You can only update your own privacy settings' });
        }

        // Verify user exists
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Validate that at least one field is being updated
        const validFields = [
            'email_privacy',
            'phone_privacy',
            'birth_date_privacy',
            'location_privacy',
            'bio_privacy',
            'friends_list_privacy',
            'achievements_privacy'
        ];

        const hasValidField = validFields.some(field => updates[field] !== undefined);
        if (!hasValidField) {
            return res.status(400).json({ error: 'No valid privacy settings provided' });
        }

        // Update settings (validation happens in model)
        const updatedSettings = await PrivacySetting.update(id, updates);

        res.json({
            message: 'Privacy settings updated successfully',
            settings: updatedSettings
        });
    } catch (error) {
        // Handle validation errors from model
        if (error.message.includes('Invalid privacy level')) {
            return res.status(400).json({ error: error.message });
        }
        next(error);
    }
}

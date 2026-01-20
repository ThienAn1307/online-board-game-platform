import knex from '../db/connection.js';
import PrivacySetting from '../models/PrivacySetting.js';

/**
 * PrivacyService
 * Handles privacy filtering logic for user profiles
 */
class PrivacyService {
    /**
     * Check if viewer can see a field based on privacy settings
     */
    static async canViewField(fieldName, ownerId, viewerId, privacySettings) {
        // Owner can always see their own fields
        if (ownerId === viewerId) {
            return true;
        }

        const privacyLevel = privacySettings[`${fieldName}_privacy`];

        // Public fields are visible to everyone
        if (privacyLevel === 'public') {
            return true;
        }

        // Private fields only visible to owner
        if (privacyLevel === 'private') {
            return false;
        }

        // Friends-only fields require friendship check
        if (privacyLevel === 'friends') {
            if (!viewerId) return false;
            return await this.areFriends(ownerId, viewerId);
        }

        return false;
    }

    /**
     * Check if two users are friends
     */
    static async areFriends(userId1, userId2) {
        const friendship = await knex('friendships')
            .where(function () {
                this.where({ user_id: userId1, friend_id: userId2 })
                    .orWhere({ user_id: userId2, friend_id: userId1 });
            })
            .where('status', 'accepted')
            .first();

        return !!friendship;
    }

    /**
     * Filter user profile based on privacy settings
     */
    static async filterProfile(profile, viewerId) {
        if (!profile) return null;

        const ownerId = profile.id;

        // Get privacy settings
        const privacySettings = await PrivacySetting.findByUserId(ownerId);
        if (!privacySettings) {
            // If no settings found, use defaults (shouldn't happen with trigger)
            privacySettings = PrivacySetting.getDefaults();
        }

        // Owner sees everything
        if (ownerId === viewerId) {
            return profile;
        }

        // Filter fields based on privacy
        const filtered = { ...profile };

        // Check each private field
        const fieldsToCheck = ['email', 'phone', 'birth_date', 'location', 'bio'];

        for (const field of fieldsToCheck) {
            if (profile[field] !== null && profile[field] !== undefined) {
                const canView = await this.canViewField(field, ownerId, viewerId, privacySettings);
                if (!canView) {
                    filtered[field] = null;
                }
            }
        }

        return filtered;
    }

    /**
     * Check if viewer can see friends list
     */
    static async canViewFriendsList(ownerId, viewerId) {
        if (ownerId === viewerId) return true;

        const privacySettings = await PrivacySetting.findByUserId(ownerId);
        if (!privacySettings) return false;

        const privacyLevel = privacySettings.friends_list_privacy;

        if (privacyLevel === 'public') return true;
        if (privacyLevel === 'private') return false;
        if (privacyLevel === 'friends') {
            if (!viewerId) return false;
            return await this.areFriends(ownerId, viewerId);
        }

        return false;
    }

    /**
     * Check if viewer can see achievements
     */
    static async canViewAchievements(ownerId, viewerId, isAdmin = false) {
        // Admin can view all achievements
        if (isAdmin) return true;

        if (ownerId === viewerId) return true;

        const privacySettings = await PrivacySetting.findByUserId(ownerId);
        if (!privacySettings) return true; // Default to public

        const privacyLevel = privacySettings.achievements_privacy;

        if (privacyLevel === 'public') return true;
        if (privacyLevel === 'private') return false;
        if (privacyLevel === 'friends') {
            if (!viewerId) return false;
            return await this.areFriends(ownerId, viewerId);
        }

        return false;
    }

    /**
     * Get relationship between two users
     */
    static async getRelationship(userId1, userId2) {
        if (userId1 === userId2) return 'self';
        if (!userId2) return 'stranger';

        const areFriends = await this.areFriends(userId1, userId2);
        return areFriends ? 'friend' : 'stranger';
    }
}

export default PrivacyService;

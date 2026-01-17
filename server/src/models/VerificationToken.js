import { BaseRepository } from "./BaseRepository.js";

class VerificationToken extends BaseRepository {
    constructor() {
        super("verification_tokens");
    }

    /**
     * Create a new verification token
     * @param {number} userId - User ID
     * @param {string} token - Verification token
     * @param {string} type - Token type (default: 'email_verification')
     * @param {number} expiresInHours - Hours until expiration (default: 1)
     * @param {Object} metadata - Additional data to store (optional)
     * @returns {Promise<Object>} Created token record
     */
    async createToken(userId, token, type = 'email_verification', expiresInHours = 1, metadata = null) {
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + expiresInHours);

        return await this.create({
            user_id: userId,
            token,
            type,
            expires_at: expiresAt,
            is_used: false,
            metadata: metadata ? JSON.stringify(metadata) : null,
        });
    }

    /**
     * Find valid token (not expired, not used)
     * @param {string} token - Token to find
     * @param {string} type - Token type (default: 'email_verification')
     * @returns {Promise<Object|null>} Token record or null if invalid
     */
    async findValidToken(token, type = 'email_verification') {
        const tokenRecord = await this.findOne({ token, type, is_used: false });

        if (!tokenRecord) {
            return null;
        }

        // Check expiration
        if (new Date(tokenRecord.expires_at) < new Date()) {
            return null; // Token expired
        }

        // Parse metadata if exists
        if (tokenRecord.metadata) {
            try {
                tokenRecord.metadata = JSON.parse(tokenRecord.metadata);
            } catch (e) {
                tokenRecord.metadata = null;
            }
        }

        return tokenRecord;
    }

    /**
     * Mark token as used
     * @param {number} tokenId - Token ID
     * @returns {Promise<Object>} Updated token record
     */
    async markAsUsed(tokenId) {
        return await this.update(tokenId, { is_used: true });
    }

    /**
     * Delete old tokens for a user
     * @param {number} userId - User ID
     * @param {string} type - Token type (default: 'email_verification')
     * @returns {Promise<number>} Number of deleted tokens
     */
    async deleteUserTokens(userId, type = 'email_verification') {
        return await this.db(this.tableName)
            .where({ user_id: userId, type })
            .delete();
    }
}

export default new VerificationToken();

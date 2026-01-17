import { BaseRepository } from "./BaseRepository.js";

class Friendship extends BaseRepository {
    constructor() {
        super("friendships");
    }

    /**
     * Send friend request
     */
    async sendRequest(userId, friendId) {
        // Check if friendship already exists
        const existing = await this.db(this.tableName)
            .where({ user_id: userId, friend_id: friendId })
            .orWhere({ user_id: friendId, friend_id: userId })
            .first();

        if (existing) {
            throw new Error("Friendship already exists");
        }

        return await this.create({
            user_id: userId,
            friend_id: friendId,
            status: "pending",
        });
    }

    /**
     * Accept friend request
     */
    async acceptRequest(requestId, userId) {
        const request = await this.findById(requestId);

        if (!request) {
            throw new Error("Friend request not found");
        }

        if (request.friend_id !== userId) {
            throw new Error("Unauthorized");
        }

        return await this.update(requestId, { status: "accepted" });
    }

    /**
     * Get user's friends
     */
    async getUserFriends(userId, options = {}) {
        const { limit, offset } = options;

        let query = this.db(this.tableName)
            .where({ user_id: userId, status: "accepted" })
            .orWhere({ friend_id: userId, status: "accepted" })
            .select("*");

        // Apply pagination if provided
        if (limit) {
            query = query.limit(limit);
        }
        if (offset) {
            query = query.offset(offset);
        }

        const friends = await query;

        // Get friend user details
        const friendDetails = await Promise.all(
            friends.map(async (friendship) => {
                const friendId = friendship.user_id === userId
                    ? friendship.friend_id
                    : friendship.user_id;

                const friend = await this.db("users")
                    .where({ id: friendId })
                    .select("id", "username", "display_name", "avatar_url")
                    .first();

                return {
                    ...friendship,
                    friend,
                };
            })
        );

        return friendDetails;
    }

    /**
     * Get total count of user's friends
     */
    async getUserFriendsCount(userId) {
        const result = await this.db(this.tableName)
            .where(function () {
                this.where({ user_id: userId, status: "accepted" })
                    .orWhere({ friend_id: userId, status: "accepted" });
            })
            .count("* as count")
            .first();

        return parseInt(result.count);
    }

    /**
     * Get pending friend requests for user
     */
    async getPendingRequests(userId, options = {}) {
        const { limit, offset } = options;

        let query = this.db(this.tableName)
            .where({ friend_id: userId, status: "pending" })
            .select("*");

        // Apply pagination if provided
        if (limit) {
            query = query.limit(limit);
        }
        if (offset) {
            query = query.offset(offset);
        }

        const requests = await query;

        // Get requester details
        const requestDetails = await Promise.all(
            requests.map(async (request) => {
                const requester = await this.db("users")
                    .where({ id: request.user_id })
                    .select("id", "username", "display_name", "avatar_url")
                    .first();

                return {
                    ...request,
                    requester,
                };
            })
        );

        return requestDetails;
    }

    /**
     * Get total count of pending friend requests for user
     */
    async getPendingRequestsCount(userId) {
        const result = await this.db(this.tableName)
            .where({ friend_id: userId, status: "pending" })
            .count("* as count")
            .first();

        return parseInt(result.count);
    }
}

export default new Friendship();

// Same relative base as the other API modules (Vite proxies /api in dev).
const API_URL = import.meta.env.VITE_API_URL || "/api";

const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
    };
};

// ==================== Statistics APIs ====================

/**
 * Get system statistics with time filtering
 * @param {string} period - 'week' | 'month' | 'year' | 'all'
 */
export async function getStats(period = "all") {
    const response = await fetch(`${API_URL}/admin/stats?period=${period}`, {
        headers: getAuthHeaders(),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to fetch stats");
    }

    return response.json();
}

/**
 * Get time-series statistics for charts
 * @param {string} period - 'week' | 'month' | 'year' | 'all'
 * @param {string} metric - 'users' | 'scores' | 'games'
 */
export async function getTimeSeriesStats(period = "month", metric = "users") {
    const response = await fetch(
        `${API_URL}/admin/stats/timeseries?period=${period}&metric=${metric}`,
        {
            headers: getAuthHeaders(),
        }
    );

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to fetch time series stats");
    }

    return response.json();
}

// ==================== User Management APIs ====================

/**
 * Get all users with filtering and pagination
 * @param {Object} params - { page, limit, search, is_active, is_admin, sort_by, sort_order }
 */
export async function getAllUsers(params = {}) {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
            queryParams.append(key, value);
        }
    });

    const response = await fetch(`${API_URL}/admin/users?${queryParams}`, {
        headers: getAuthHeaders(),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to fetch users");
    }

    return response.json();
}

/**
 * Get user details by ID
 * @param {number} id - User ID
 */
export async function getUserById(id) {
    const response = await fetch(`${API_URL}/admin/users/${id}`, {
        headers: getAuthHeaders(),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to fetch user");
    }

    return response.json();
}

/**
 * Update user information
 * @param {number} id - User ID
 * @param {Object} data - User data to update
 */
export async function updateUser(id, data) {
    const response = await fetch(`${API_URL}/admin/users/${id}`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to update user");
    }

    return response.json();
}

/**
 * Toggle user active status
 * @param {number} id - User ID
 * @param {boolean} isActive - Active status
 */
export async function toggleUserActive(id, isActive) {
    const response = await fetch(`${API_URL}/admin/users/${id}/toggle-active`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ is_active: isActive }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to toggle user status");
    }

    return response.json();
}

/**
 * Change user role (admin/user)
 * @param {number} id - User ID
 * @param {boolean} isAdmin - Admin status
 */
export async function changeUserRole(id, isAdmin) {
    const response = await fetch(`${API_URL}/admin/users/${id}/change-role`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ is_admin: isAdmin }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to change user role");
    }

    return response.json();
}

/**
 * Delete user permanently
 * @param {number} id - User ID
 */
export async function deleteUser(id) {
    const response = await fetch(`${API_URL}/admin/users/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
        body: JSON.stringify({ confirm: true }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to delete user");
    }

    return response.json();
}

// ==================== Game Management APIs ====================

/**
 * Get all system settings
 */
export async function getSettings() {
    const response = await fetch(`${API_URL}/admin/settings`, {
        headers: getAuthHeaders(),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to fetch settings");
    }

    return response.json();
}

/**
 * Update a system setting
 * @param {string} key - Setting key
 * @param {any} value - Setting value
 */
export async function updateSetting(key, value) {
    const response = await fetch(`${API_URL}/admin/settings`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ key, value }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to update setting");
    }

    return response.json();
}

/**
 * Toggle game enabled/disabled
 * @param {string} gameType - Game type
 * @param {boolean} enabled - Enabled status
 */
export async function toggleGame(gameType, enabled) {
    const response = await fetch(`${API_URL}/admin/game/${gameType}/toggle`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ enabled }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to toggle game");
    }

    return response.json();
}

/**
 * Update game-specific settings
 * @param {string} gameType - Game type
 * @param {Object} settings - Game settings
 */
export async function updateGameSettings(gameType, settings) {
    const response = await fetch(`${API_URL}/admin/game/${gameType}/settings`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify(settings),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to update game settings");
    }

    return response.json();
}

/**
 * Get game-specific settings
 * @param {string} gameType - Game type
 */
export async function getGameSettings(gameType) {
    const response = await fetch(`${API_URL}/admin/game/${gameType}/settings`, {
        headers: getAuthHeaders(),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to fetch game settings");
    }

    return response.json();
}

/**
 * Update game information (name, description, category)
 * @param {string} gameType - Game type
 * @param {Object} data - { name, description, category }
 */
export async function updateGameInfo(gameType, data) {
    const response = await fetch(`${API_URL}/admin/game/${gameType}`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to update game info");
    }

    return response.json();
}

// ==================== Review Management APIs ====================

/**
 * Get all reviews with filters and pagination
 * @param {Object} params - { page, limit, game_id, rating, search, sort }
 */
export async function getAllReviews(params = {}) {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
            queryParams.append(key, value);
        }
    });

    const response = await fetch(`${API_URL}/admin/reviews?${queryParams}`, {
        headers: getAuthHeaders(),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to fetch reviews");
    }

    return response.json();
}

/**
 * Delete a review
 * @param {number} id - Review ID
 */
export async function deleteReview(id) {
    const response = await fetch(`${API_URL}/admin/reviews/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to delete review");
    }

    return response.json();
}

/**
 * Get review statistics
 */
export async function getReviewStats() {
    const response = await fetch(`${API_URL}/admin/reviews/stats`, {
        headers: getAuthHeaders(),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to fetch review stats");
    }

    return response.json();
}


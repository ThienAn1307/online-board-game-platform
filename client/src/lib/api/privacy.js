/**
 * Get privacy settings for current user
 */
export async function getPrivacySettings(userId) {
    try {
        const token = localStorage.getItem("token");
        const headers = Object.assign(
            { "Content-Type": "application/json" },
            token ? { Authorization: `Bearer ${token}` } : {}
        );
        const res = await fetch(`/api/users/${encodeURIComponent(userId)}/privacy-settings`, {
            method: "GET",
            headers,
        });
        if (!res.ok) {
            const txt = await res.text().catch(() => "");
            throw new Error(`Request failed: ${res.status} ${res.statusText} ${txt}`);
        }
        return await res.json();
    } catch (err) {
        console.error("getPrivacySettings error", err);
        throw err;
    }
}

/**
 * Update privacy settings for current user
 */
export async function updatePrivacySettings(userId, settings) {
    try {
        const token = localStorage.getItem("token");
        const headers = Object.assign(
            { "Content-Type": "application/json" },
            token ? { Authorization: `Bearer ${token}` } : {}
        );
        const res = await fetch(`/api/users/${encodeURIComponent(userId)}/privacy-settings`, {
            method: "PUT",
            headers,
            body: JSON.stringify(settings),
        });
        if (!res.ok) {
            const txt = await res.text().catch(() => "");
            throw new Error(`Request failed: ${res.status} ${res.statusText} ${txt}`);
        }
        return await res.json();
    } catch (err) {
        console.error("updatePrivacySettings error", err);
        throw err;
    }
}

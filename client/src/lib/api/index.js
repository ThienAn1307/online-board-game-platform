/**
 * Lightweight wrapper around fetch to mimic axios-like behavior.
 * Handles base URL, authorization headers, and JSON parsing.
 */

const BASE_URL = "/api";

async function request(endpoint, options = {}) {
  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, config);

    // Handle 204 No Content
    if (response.status === 204) {
      return { data: null, status: response.status };
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      // Construct an error object similar to axios
      const error = new Error(
        data?.message || response.statusText || "Request failed",
      );
      error.response = {
        data: data,
        status: response.status,
        statusText: response.statusText,
      };
      throw error;
    }

    return { data, status: response.status };
  } catch (error) {
    console.error(`API Request failed: ${endpoint}`, error);
    throw error;
  }
}

const api = {
  get: (endpoint, options = {}) =>
    request(endpoint, { ...options, method: "GET" }),
  post: (endpoint, body, options = {}) =>
    request(endpoint, {
      ...options,
      method: "POST",
      body: JSON.stringify(body),
    }),
  put: (endpoint, body, options = {}) =>
    request(endpoint, {
      ...options,
      method: "PUT",
      body: JSON.stringify(body),
    }),
  delete: (endpoint, options = {}) =>
    request(endpoint, { ...options, method: "DELETE" }),
  patch: (endpoint, body, options = {}) =>
    request(endpoint, {
      ...options,
      method: "PATCH",
      body: JSON.stringify(body),
    }),
};

export default api;

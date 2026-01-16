/**
 * Global error handler middleware
 */
export function errorHandler(err, req, res, next) {
    console.error("Error:", err);

    // Knex/Database errors
    if (err.code === "23505") {
        return res.status(409).json({ error: "Duplicate entry" });
    }
    if (err.code === "23503") {
        return res.status(400).json({ error: "Foreign key constraint violation" });
    }

    // Validation errors
    if (err.name === "ValidationError") {
        return res.status(400).json({ error: err.message });
    }

    // Default error
    const statusCode = err.statusCode || 500;
    const message = err.message || "Internal server error";

    res.status(statusCode).json({ error: message });
}

/**
 * 404 Not Found handler
 */
export function notFoundHandler(req, res) {
    res.status(404).json({ error: "Route not found" });
}

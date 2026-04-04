const handleError = (error, res, statusCode = 500) => {
    console.error("Error:", {
        message: error.message,
        code: error.code,
        stack: error.stack,
        timestamp: new Date().toISOString(),
    });

    const errorMessage =
        error.code === "ENOTFOUND" || String(error.message || "").includes("EAI_AGAIN")
            ? "Database connection error. Please try again."
            : error.message;

    return res.status(statusCode).json({
        success: false,
        error: errorMessage || "Internal server error",
    });
};

const errorMiddleware = (err, req, res, next) => {
    console.error("SERVER ERROR LOG:", err.stack);
    return res.status(err.status || 500).json({
        success: false,
        error: err.message || "Internal server error",
    });
};

module.exports = {
    handleError,
    errorMiddleware,
};

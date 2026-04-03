const HttpError = require("../utils/httpError");

const errorHandler = (err, req, res, next) => {
    if (err instanceof HttpError) {
        return res.status(err.statusCode).json({
            error: {
                message: err.message,
                details: err.details
            }
        });
    }

    console.error(err);
    return res.status(500).json({
        error: {
            message: "Internal server error"
        }
    });
};

module.exports = errorHandler;

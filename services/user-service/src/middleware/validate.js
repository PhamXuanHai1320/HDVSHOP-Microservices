const HttpError = require("../utils/httpError");

const validate = (schema, source = "body") => (req, res, next) => {
    const parsed = schema.safeParse(req[source]);

    if (!parsed.success) {
        return next(
            new HttpError(400, "Validation failed", {
                source,
                issues: parsed.error.issues.map((issue) => ({
                    path: issue.path.join("."),
                    message: issue.message
                }))
            })
        );
    }

    req[source] = parsed.data;
    return next();
};

module.exports = validate;

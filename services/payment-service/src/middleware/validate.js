const validate = (schema) => {
    return async (req, res, next) => {
        try {
            const validated = await schema.parseAsync(req.body);
            req.body = validated;
            next();
        } catch (error) {
            next(error);
        }
    };
};

module.exports = validate;

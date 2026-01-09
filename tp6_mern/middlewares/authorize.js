const authorize = (roles = []) => {
    // roles param can be a single role string (e.g. 'coordinateur') or an array of roles (e.g. ['coordinateur', 'superAdmin'])
    if (typeof roles === 'string') {
        roles = [roles];
    }

    return (req, res, next) => {
        if (!req.user || (roles.length && !roles.includes(req.user.role))) {
            // user's role is not authorized
            return res.status(403).json({ message: 'Forbidden: Access is denied' });
        }

        // authentication and authorization successful
        next();
    };
};

module.exports = authorize;

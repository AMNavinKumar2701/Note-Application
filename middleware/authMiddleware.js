const logger = require('../utils/logger')

const authMiddleware = (req, res, next) => {
    if (!req.session || !req.session.userId) {
        logger.warn(`Unauthorized access attempt → ${req.originalUrl}`)
        return res.redirect('/auth/login?msg=login_required')
    }
    next()
}

module.exports = authMiddleware

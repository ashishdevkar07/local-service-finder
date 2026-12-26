
const jwt = require("jsonwebtoken")

// Verify whether the request has a valid token
function authenticateToken(req, res, next) {
    try {
        // Check JWT secret configuration
        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is missing")

            return res.status(500).json({
                message: "Server configuration error"
            })
        }
        const authHeader = req.headers.authorization

        // Check whether token was provided
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Authentication required. Please login."
            })
        }

        const token = authHeader.split(" ")[1]

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        // Identify the account type
        if (decoded.userId) {
            req.user = {
                id: decoded.userId,
                role: decoded.role || "user"
            }
        } else if (decoded.servicemanId) {
            // Supports your existing serviceman login token
            req.user = {
                id: decoded.servicemanId,
                role: "serviceman"
            }
        }
        else if (decoded.adminId) {
            req.user = {
                id: decoded.adminId,
                role: "admin"
            }
        } else {
            return res.status(401).json({
                message: "Invalid token"
            })
        }

        next()

    } catch (err) {
        return res.status(401).json({
            message: "Invalid or expired token"
        })
    }
}

// Check whether the account has the required role
function authorizeRoles(...roles) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                message: "You are not authorized to perform this action"
            })
        }

        next()
    }
}

module.exports = {
    authenticateToken,
    authorizeRoles
}

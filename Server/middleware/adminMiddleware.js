
const adminOnly = (req, res, next) => {

    if (!req.student || req.student.role !== "Admin") {
        return res.status(403).json({
            success: false,
            message: "Access denied. Admin permission required."
        });
    }

    next();
};

module.exports = adminOnly;

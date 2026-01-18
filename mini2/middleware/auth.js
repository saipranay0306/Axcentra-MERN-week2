const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    const token = req.header('Authorization');
    if (!token) return res.status(401).json("Access Denied. No token provided.");

    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET);
        req.user = verified; // This adds the user ID to the request
        next();
    } catch (err) {
        res.status(400).json("Invalid Token");
    }
};
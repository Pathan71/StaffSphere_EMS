import jwt from "jsonwebtoken";

export const protect = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({error: "Unauthorized. Token required"});
        }

        const token = authHeader.split(" ")[1];

        if (!token) {
            return res.status(401).json({error: "Unauthorized. Token missing"});
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.session = decoded;

        next();

    } catch (err) {
        console.error("Auth middleware error:", err.message);
        return res.status(401).json({error: "Invalid or expired token"});
    }
};

export const protectAdmin = (req, res, next) => {
    if (req.session?.role !== "ADMIN") {
        return res.status(403).json({
            error: "Admin access required"
        });
    }

    next();
};
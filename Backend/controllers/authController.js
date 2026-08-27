import User from "../models/User.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken"

// Login for employee and admin
export const login = async (req, res) => {
    try {
        const { email, password, role_type } = req.body;

        // Validate request body
        if (!email || !password || !role_type) {
            return res.status(400).json({ message: "Email, password and role are required" });
        }

        // Find user
        const user = await User.findOne({ email: email.trim().toLowerCase() });

        // User does not exist
        if (!user) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        // Check selected role
        if (role_type === "admin" && user.role !== "ADMIN") {
            return res.status(403).json({ message: "This account is not registered as admin" });
        }

        if (role_type === "employee" && user.role !== "EMPLOYEE") {
            return res.status(403).json({ message: "This account is not registered as employee" });
        }

        // Check password
        const isValid = await bcrypt.compare(password, user.password);

        if (!isValid) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        // JWT payload
        const payload = {
            userId: user._id.toString(),
            role: user.role,
            email: user.email
        };

        // Generate token
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "30d" });

        return res.status(200).json({
            success: true,
            message: "Login successful",
            user: payload,
            token
        });

    } catch (err) {
        console.error("Login error:", err);
        return res.status(500).json({ message: "Login failed, please try again" });
    }
};

// Get session for employee and admin
export const session = (req, res) => {
    const session = req.session;
    return res.json({ user: session })
}

// Change password for employee and admin
export const ChangePassword = async (req, res) => {
    try {
        const session = req.session;
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ message: "Both passwords are required" })
        }

        const user = await User.findById(session.userId)
        if (!user) {
            return res.status(404).json({ message: "User not found" })
        }

        const isValid = await bcrypt.compare(currentPassword, user.password);
        if (!isValid) {
            return res.status(400).json({ message: "Current password is incorrect" })
        }

        const hashed = await bcrypt.hash(newPassword, 10);

        await User.findByIdAndUpdate(session.userId, { password: hashed })

        return res.status(200).json({ success: true, message: "Password updated successfully" })
    }
    catch (err) {
        console.error("Change password error:", err)
        return res.status(500).json({ message: "Failed to change password" })
    }
}
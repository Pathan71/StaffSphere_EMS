import Employee from "../models/Employee.js";
import bcrypt from "bcrypt"
import User from "../models/User.js";

// Get Employee
export const getEmployees = async (req, res) => {
    try {
        const { department } = req.query;

        const where = { isDeleted: false };

        if (department) {
            where.department = department;
        }

        const employees = await Employee.find(where)
            .sort({ createdAt: -1 })
            .populate("userId", "email role");

        const result = employees.map((emp) => {
            const employee = emp.toObject();

            return {
                ...employee,
                id: emp._id.toString(),
                user: emp.userId
                    ? {
                        email: emp.userId.email,
                        role: emp.userId.role
                    }
                    : null
            };
        });

        return res.status(200).json(result);

    } catch (err) {
        console.error("Get employees error:", err);

        return res.status(500).json({
            message: "Failed to fetch employees",
            error: err.message
        });
    }
};

// Create Employee
export const createEmployee = async (req, res) => {
    try {
        const { firstName, lastName, email, phone, position, department, basicSalary, allowances, deductions, joinDate, password, role, bio } = req.body;

        if (!firstName || !lastName || !email || !phone || !position || !joinDate || !password) {
            return res.status(400).json({ message: "Missing required fields" })
        }

        if (!email) {
            return res.status(400).json({ message: "Email already exists" })
        }

        const hashed = await bcrypt.hash(password, 10)

        const user = await User.create({
            email: email.trim(),
            password: hashed,
            role: role || "EMPLOYEE"
        })

        const employee = await Employee.create({
            userId: user._id,
            firstName,
            lastName,
            email,
            phone,
            position,
            department: department || "Engineering",
            basicSalary: Number(basicSalary) || 0,
            allowances: Number(allowances) || 0,
            deductions: Number(deductions) || 0,
            joinDate: new Date(joinDate),
            bio: bio || ""
        })
        return res.status(201).json({ success: true, employee })
    }
    catch (err) {
        console.error("Create employee error", err)
        return res.status(500).json({ message: "Failed to create employee" })
    }
}

// Update Employee by Id
export const updateEmployee = async (req, res) => {
    try {
        const { id } = req.params;

        const { firstName, lastName, email, phone, position, department, basicSalary, allowances, deductions, password, role, bio, employmentStatus } = req.body;

        const employee = await Employee.findById(id)
        if (!employee) {
            return res.status(404).json({ message: "Employee not found" })
        }

        const employeeUpdate = {
            firstName,
            lastName,
            email,
            phone,
            position,
            department: department || "Engineering",
            basicSalary: Number(basicSalary) || 0,
            allowances: Number(allowances) || 0,
            deductions: Number(deductions) || 0,
            employmentStatus: employmentStatus || "ACTIVE",
            bio: bio || ""
        }

        await Employee.findByIdAndUpdate(
            id,
            employeeUpdate,
            {new: true, runValidators: true}
        )

        // Update user record
        const userUpdate = { email }
        if (role) userUpdate.role = role;
        if (password) {
            userUpdate.password = await bcrypt.hash(password, 10)
        }
        await User.findByIdAndUpdate(employee.userId, userUpdate)

        return res.status(200).json({ success: true, message: "Employee updated successfully" })
    }
    catch (err) {
        return res.status(500).json({ message: "Failed to update employee" })
    }
}

// Delete Employee by Id
export const deleteEmployee = async (req, res) => {
    try {
        const { id } = req.params;

        const employee = await Employee.findById(id)
        if (!employee) {
            return res.status(404).json({ message: "Employee not found" })
        }

        employee.isDeleted = true;
        employee.employmentStatus = "INACTIVE";

        await employee.save()

        return res.status(200).json({ success: true, message: "Employee deleted successfully" })
    }
    catch (err) {
        return res.status(500).json({ message: "Failed to delete employee" })
    }
}
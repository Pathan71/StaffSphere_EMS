import Payslip from "../models/Payslip.js";
import Employee from "../models/Employee.js"

// Create Payslip 
export const createPayslip = async (req, res) => {
    try {
        const { employeeId, month, year, basicSalary, allowances, deductions } = req.body;

        if (!employeeId || !month || !year || !basicSalary) {
            return res.status(400).json({ message: "Missing Fields" })
        }

        const netSalary = Number(basicSalary) + Number(allowances || 0) - Number(deductions || 0);

        const payslip = await Payslip.create({
            employeeId,
            month: Number(month),
            year: Number(year),
            basicSalary: Number(basicSalary),
            allowances: Number(allowances || 0),
            deductions: Number(deductions || 0),
            netSalary,
        })
        return res.json({ success: true, data: payslip })
    }
    catch (err) {
        return res.status(500).json({ message: err.message })
    }
}

// Get Payslip 
export const getPayslip = async (req, res) => {
    try {
        const session = req.session;
        const isAdmin = session.role === "ADMIN"

        if (isAdmin) {
            const payslips = await Payslip.find({})
                .populate('employeeId')
                .sort({ createdAt: -1 })

            const data = payslips.map((p) => {
                const obj = p.toObject();

                return {
                    ...obj,
                    id: obj._id?.toString(),
                    employee: obj.employeeId || null,
                    employeeId: obj.employeeId?._id?.toString() || null
                };
            })
            return res.json({ data })
        }
        else {
            const employee = await Employee.findOne({ userId: session.userId })
            if (!employee) {
                return res.status(404).json({ message: "Not Found" })
            }

            const payslips = await Payslip.find({ employeeId: employee._id }).sort({ createdAt: -1 })
            return res.json({ data: payslips })
        }
    }
    catch (err) {
        return res.status(500).json({ message: err.message })
    }
}

// Get Payslip by Id 
export const getPayslipById = async (req, res) => {
    try {
        const { id } = req.params;

        const payslip = await Payslip.findById(id).populate("employeeId").lean();

        if (!payslip) {
            return res.status(404).json({ message: "Not Found" })
        }

        return res.status(200).json({
            ...payslip,
            id: payslip._id.toString(),
            employeeId: payslip.employeeId?._id
                ? payslip.employeeId._id.toString()
                : null,
            employee: payslip.employeeId || null
        });
    }
    catch (err) {
        return res.status(500).json({ message: err.message })
    }
}
import mongoose from "mongoose";

const payslipSchema = new mongoose.Schema({
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", required: true },
    month: { type: Date, required: true },
    year: { type: Date, required: true },
    basicSalary: { type: Number, required: true },
    allowances: { type: Number, default: 0 },
    deductions: { type: Number, default: 0 },
    netSalary: { type: Number, required: true }
}, {
    timestamps: true
})

const Payslip = mongoose.models.payslip || mongoose.model("Payslips", payslipSchema)

export default Payslip;
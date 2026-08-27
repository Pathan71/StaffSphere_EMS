import { inngest } from "../inngest/index.js";
import Attendance from "../models/Attendance.js";
import Employee from "../models/Employee.js";


// Clock in/out for employee
export const clockInOut = async (req, res) => {
    try {
        const session = req.session;

        if (!session?.userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const employee = await Employee.findOne({ userId: session.userId })
        if (!employee) {
            return res.status(404).json({ message: "Employee not found" })
        }

        // Deleted Employee
        if (employee.isDeleted) {
            return res.status(403).json({ message: "Your account is deactivated. You cannot clock in/out" })
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const existing = await Attendance.findOne({
            employeeId: employee._id,
            date: today
        })

        // Clock-In
        const now = new Date()
        if (!existing) {
            const isLate = now.getHours() >= 9 && now.getMinutes() >= 0;
            const attendance = await Attendance.create({
                employeeId: employee._id,
                date: today,
                checkIn: now,
                status: isLate ? "LATE" : "PRESENT"
            })

            await inngest.send({
                name: "employee/check-out",
                data: {
                    employeeId: employee._id,
                    attendanceId: attendance._id
                }
            })

            return res.json({ success: true, type: "CHECK_IN", data: attendance })
        }
        else if (!existing.checkOut) {
            const checkInTime = new Date(existing.checkIn).getTime()
            const diffMs = now.getTime() - checkInTime
            const diffHours = diffMs / (1000 * 60 * 60)

            existing.checkOut = now;

            // Compute working hours and day type
            const workingHours = parseFloat(diffHours.toFixed(2))
            let dayType = "Half Day";

            if (workingHours >= 8) dayType = "Full Day"
            else if (workingHours >= 6) dayType = "Three Quarter Day";
            else if (workingHours >= 4) dayType = "Half Day"
            else dayType = "Short Day";

            existing.workingHours = workingHours;
            existing.dayType = dayType;

            await existing.save()
            return res.json({ success: true, type: "CHECK_OUT", data: existing })
        }
        else {
            return res.json({ success: true, type: "CHECK_OUT", data: existing })
        }
    }
    catch (err) {
        console.error("Attendance Error:", err)
        return res.status(500).json({ message: "Opration Failed", error: err.message })
    }
}

// Get attendance for employee
export const getAttendance = async (req, res) => {
    try {
        const session = req.session;

        if (!session?.userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const employee = await Employee.findOne({ userId: session.userId })

        if (!employee) {
            return res.status(404).json({ message: "Employee not found" })
        }

        const limit = parseInt(req.query.limit || 30);
        const history = await Attendance.find({ employeeId: employee._id }).sort({ date: -1 }).limit(limit)

        return res.json({
            data: history,
            employee: { isDaleted: employee.isDaleted }
        })
    }
    catch (err) {
        return res.status(500).json({ message: "Opration Failed", error: err.message })
    }
}
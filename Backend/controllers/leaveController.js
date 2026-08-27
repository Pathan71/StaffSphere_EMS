import { inngest } from "../inngest/index.js";
import Employee from "../models/Employee.js"
import Leave from "../models/Leaves.js"

// Create Leave
export const createLeave = async (req, res) => {
    try {
        const session = req.session;
        const employee = await Employee.findOne({userId: session.userId})

        if(!employee) {
            return res.status(404).json({message: "Employee not found"})
        }

        if(employee.isDeleted) {
            return res.status(403).json({message: "Your account is deactivated. You cannot apply for leave."})
        }

        const {type, startDate, endDate, reason} = req.body;
        if(!type || !startDate || !endDate || !reason) {
            return res.status(400).json({message: "Missing Fields"})
        }

        const today = new Date();
        today.setHours(0,0,0,0);
        if(new Date(startDate) <= today || new Date(endDate) <= today) {
            return res.status(400).json({message: "Leave dates must be in the future"})
        }

        if(new Date(endDate) < today) {
            return res.status(400).json({message: "End date cannot be before start date"})
        }

        const leave = await Leave.create({
            employeeId: employee._id,
            type,
            startDate: new Date(startDate),
            endDate: new Date(endDate),
            reason,
            status: "PENDING"
        })

        await inngest.send({
            name: "leave/pending",
            data: {leaveId: leave._id}
        })

        return res.json({success: true, data: leave})
    } 
    catch (err) {
        return res.status(500).json({message: err.message})
    }
}

// Get Leave
export const getLeaves = async (req, res) => {
    try {
        const session = req.session;
        const isAdmin = session.role === "ADMIN"
 
        if (isAdmin) {
            const status = req.query.status;
            const where = status ? {status} : {};
            const leaves =  await Leave.find(where).populate("employeeId").sort({createAt: -1});
            
            const data = leaves.map((l) => {
                const obj = l.toObject();
                return {
                    ...obj,
                    id: obj._id.toString(),
                    employee: obj.employeeId,
                    employeeId: obj.employeeId?._id?.toString(),
                }
            })
            return res.json({data})
        }
        else {
            const employee = await Employee.findOne({
                userId: session.userId,
            }).lean();
            if(!employee) {
                return res.statu(404).json({message: "Not Found"})
            };

            const leaves = await Leave.find({
                employeeId: employee._id
            }).sort({createdAt: -1});

            return res.json({
                data: leaves,
                employee: {...employee, id: employee._id.toString()}
            })
        }
    } 
    catch (err) {
        return res.status(500).json({message: err.message})
    }
}

// Update Leave Status
export const updateLeaveStatus = async (req, res) => {
    try {
        const {status} = req.body;
        if(!["APPROVED", "REJECTED", "PENDING"].includes(status)) {
            return res.status(400).json({message: "Invalid status"})
        }

        const leaveApp = await Leave.findByIdAndUpdate(req.params.id, {status}, {returnDocument: "after"})
        
        return res.json({success: true, data: leaveApp})
    } 
    catch (err) {
        return res.status(500).json({message: err.message})
    }
}


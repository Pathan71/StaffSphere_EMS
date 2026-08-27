import Employee from "../models/Employee.js";


// Get Profile
export const getProfile = async (req, res) => {
    try {
        const session = req.session;
        const employee = await Employee.findOne({userId: session.userId})

        if(!employee) {
            // Authenticated user is not an amployee - return admin profile
            return res.json({
                firstName: "Admin",
                lastName: "",
                email: session.email
            })
        }
        return res.json(employee)
    } 
    catch (err) {
        return res.status(500).json({message: "Failed to fetch profile"})
    }
}

// Get Profile
export const updateProfile = async (req, res) => {
    try {
        const session = req.session;
        const employee = await Employee.findOne({userId: session.userId})

        if(!employee) {
            return res.status(404).json({message: "Employee not found"})
        }

        if(employee.isDeleted) {
            return res.status(403).json({message: "Your account is deactivated. You cannot update your profile"})
        }

        await Employee.findByIdAndUpdate(employee._id, {
            bio: req.body.bio
        })
        return res.json({success: true})
    } 
    catch (err) {
        return res.status(500).json({message: "Failed to update profile"})
    }
}
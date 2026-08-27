import express from 'express'
import cors from 'cors'
import "dotenv/config"
import multer from "multer"
import connectDB from './config/db.js'
import authRouter from './routes/authRoutes.js'
import employeeRouter from './routes/employeeRoutes.js'
import profileRouter from './routes/profileRoutes.js'
import attendanceRouter from './routes/attendanceRoutes.js'
import leaveRouter from './routes/leaveRoutes.js'
import payslipRouter from './routes/payslipRoutes.js'
import dashboardRouter from './routes/dashboardRoutes.js'

// Inngest Application for showing msg
import { serve } from "inngest/express";
import { inngest, functions } from "./inngest/index.js"

const app = express()
const port = process.env.PORT || 4000


// Middleware
app.use(cors())
app.use(express.json())
app.use(multer().none())

// Routes
app.get("/", (req, res) => {
    res.send("Server is running...")
})

app.use("/api/auth", authRouter)
app.use("/api/employees", employeeRouter)
app.use("/api/profile", profileRouter)
app.use("/api/attendance", attendanceRouter)
app.use("/api/leave", leaveRouter)
app.use("/api/payslips", payslipRouter)
app.use("/api/dashboard", dashboardRouter)

// Inngest 
app.use("/api/inngest", serve({ client: inngest, functions }));

// MongoDB Connect
await connectDB()

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`)
})
import express, { Router } from "express"
import { ChangePassword, login, session } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";


const authRouter = Router();

authRouter.post("/login", login)
authRouter.get("/session", protect, session)
authRouter.put("/change-password", protect, ChangePassword)

export default authRouter;
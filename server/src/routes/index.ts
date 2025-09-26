import express from "express"
import userRoutes from "./userRoutes"
import businessRoutes from "./businessRoutes"

const router = express.Router()

router.use("/", userRoutes)
router.use("/", businessRoutes)

export default router

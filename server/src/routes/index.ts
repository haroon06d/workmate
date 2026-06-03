import express from "express"
import userRoutes from "./userRoutes"
import businessRoutes from "./businessRoutes"
import workRoutes from "./workRoutes"

const router = express.Router()

router.use("/", userRoutes)
router.use("/", businessRoutes)
router.use("/", workRoutes)

export default router 

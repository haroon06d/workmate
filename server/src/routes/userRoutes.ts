import express from "express"
import * as userController from "../controllers/userController"

const router = express.Router()

router.get("/user", userController.getUser)
router.patch("/user/:id", userController.updateUser)

export default router

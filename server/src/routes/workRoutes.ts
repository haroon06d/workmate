import express from "express"
import * as workController from "../controllers/workController"

const router = express.Router()

router.get("/client", workController.checkClient)
router.post("/work", workController.createWork)

export default router

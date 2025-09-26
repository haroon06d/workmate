import express from "express"
import * as workController from "../controllers/workController"

const router = express.Router()

router.get("/client", workController.checkClient)
router.post("/work", workController.createWork)
router.get("/work/:id", workController.getWork)

export default router

import express from "express"
import * as businessController from "../controllers/businessController"

const router = express.Router()

router.post("/business", businessController.createBusiness)
router.get("/business/:id", businessController.getBusiness)
router.patch("/business/:id", businessController.updateBusiness)

export default router

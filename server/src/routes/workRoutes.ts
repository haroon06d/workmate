import express from "express"
import * as workController from "../controllers/workController"

const router = express.Router()

router.get("/client", workController.checkClient)

router.post("/work", workController.createWork)
router.get("/work/:id", workController.getWork)
router.delete("/work/:id", workController.deleteWork)

router.get("/works", workController.getAllWorks)
router.get("/works/pending-payments", workController.getPendingPaymentWorks)
router.get("/works/by-client", workController.getWorksByClient)

export default router

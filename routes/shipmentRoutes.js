import express from "express"
import {
  createShipment, getShipments, getShipmentById,
  updateShipment, deleteShipment, trackShipment
} from "../controllers/shipmentController.js"
import { protect } from "../middleware/authMiddleware.js"

const router = express.Router()

router.get("/track/:trackingId", trackShipment)

router.use(protect)
router.route("/")
  .post(createShipment)
  .get(getShipments)

router.route("/:id")
  .get(getShipmentById)
  .put(updateShipment)
  .delete(deleteShipment)

export default router
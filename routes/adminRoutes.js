import express from "express"
import {
  getDashboard, getAllUsers, deleteUser,
  getAllShipments, updateShipmentStatus
} from "../controllers/adminController.js"
import { protect } from "../middleware/authMiddleware.js"
import { adminOnly } from "../middleware/authMiddleware.js"

const router = express.Router()

router.use(protect, adminOnly)

router.get("/dashboard",              getDashboard)
router.get("/users",                  getAllUsers)
router.delete("/user/:id",            deleteUser)
router.get("/shipments",              getAllShipments)
router.put("/shipment/:id/status",    updateShipmentStatus)

export default router
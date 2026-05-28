import User              from "../models/User.js"
import Shipment          from "../models/Shipment.js"
import WalletTransaction from "../models/WalletTransaction.js"
import asyncHandler      from "../middleware/asyncHandler.js"
import { sendSuccess, sendError } from "../utils/response.js"

// @GET /api/admin/dashboard
export const getDashboard = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalShipments,
    deliveredShipments,
    pendingShipments,
    revenueData,
  ] = await Promise.all([
    User.countDocuments({ role: "user" }),
    Shipment.countDocuments(),
    Shipment.countDocuments({ status: "delivered" }),
    Shipment.countDocuments({ status: "pending" }),
    WalletTransaction.aggregate([
      { $match: { type: "credit" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
  ])

  const totalRevenue = revenueData[0]?.total || 0
  const successRate  = totalShipments
    ? ((deliveredShipments / totalShipments) * 100).toFixed(1)
    : 0

  sendSuccess(res, "Dashboard data fetched", {
    totalUsers,
    totalShipments,
    deliveredShipments,
    pendingShipments,
    totalRevenue,
    successRate,
  })
})

// @GET /api/admin/users
export const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find()
    .select("-password -refreshToken")
    .sort({ createdAt: -1 })
  sendSuccess(res, "Users fetched", { users })
})

// @DELETE /api/admin/user/:id
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id)
  if (!user) return sendError(res, "User not found", 404)
  sendSuccess(res, "User deleted")
})

// @GET /api/admin/shipments
export const getAllShipments = asyncHandler(async (req, res) => {
  const shipments = await Shipment.find()
    .populate("userId", "name email")
    .sort({ createdAt: -1 })
  sendSuccess(res, "All shipments fetched", { shipments })
})

// @PUT /api/admin/shipment/:id/status
export const updateShipmentStatus = asyncHandler(async (req, res) => {
  const { status, location, message } = req.body
  const shipment = await Shipment.findById(req.params.id)
  if (!shipment) return sendError(res, "Shipment not found", 404)

  shipment.status = status
  shipment.trackingHistory.push({
    status, location: location || "",
    message: message || `Status updated to ${status}`,
  })
  await shipment.save()
  sendSuccess(res, "Status updated", { shipment })
})
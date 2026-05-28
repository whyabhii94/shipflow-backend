import Shipment from "../models/Shipment.js"
import asyncHandler from "../middleware/asyncHandler.js"
import { sendSuccess, sendError } from "../utils/response.js"
import { generateTrackingId } from "../utils/generateTrackingId.js"

// @POST /api/shipments
export const createShipment = asyncHandler(async (req, res) => {
  const {
    senderName, senderPhone, senderAddress,
    receiverName, receiverPhone, receiverAddress,
    courier, weight, shipmentType, paymentMode
  } = req.body

  const price = Math.round(80 + weight * 40)
  const estimatedDelivery = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)

  const shipment = await Shipment.create({
    userId: req.user._id,
    trackingId: generateTrackingId(),
    senderName, senderPhone, senderAddress,
    receiverName, receiverPhone, receiverAddress,
    courier: courier || "Delhivery",
    weight, shipmentType, paymentMode,
    price, estimatedDelivery,
    trackingHistory: [{
      status: "pending",
      location: senderAddress,
      message: "Shipment booked successfully",
    }],
  })

  sendSuccess(res, "Shipment created successfully", { shipment }, 201)
})

// @GET /api/shipments
export const getShipments = asyncHandler(async (req, res) => {
  const { status, search, page = 1, limit = 10 } = req.query
  const query = { userId: req.user._id }

  if (status) query.status = status
  if (search) query.$or = [
    { trackingId:    { $regex: search, $options: "i" } },
    { receiverName:  { $regex: search, $options: "i" } },
    { senderName:    { $regex: search, $options: "i" } },
  ]

  const total     = await Shipment.countDocuments(query)
  const shipments = await Shipment.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit))

  sendSuccess(res, "Shipments fetched", {
    shipments, total,
    page: Number(page),
    pages: Math.ceil(total / limit),
  })
})

// @GET /api/shipments/:id
export const getShipmentById = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findOne({
    _id: req.params.id, userId: req.user._id
  })
  if (!shipment) return sendError(res, "Shipment not found", 404)
  sendSuccess(res, "Shipment fetched", { shipment })
})

// @PUT /api/shipments/:id
export const updateShipment = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findOne({
    _id: req.params.id, userId: req.user._id
  })
  if (!shipment) return sendError(res, "Shipment not found", 404)

  Object.assign(shipment, req.body)
  await shipment.save()
  sendSuccess(res, "Shipment updated", { shipment })
})

// @DELETE /api/shipments/:id
export const deleteShipment = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findOneAndDelete({
    _id: req.params.id, userId: req.user._id
  })
  if (!shipment) return sendError(res, "Shipment not found", 404)
  sendSuccess(res, "Shipment deleted")
})

// @GET /api/shipments/track/:trackingId
export const trackShipment = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findOne({
    trackingId: req.params.trackingId
  }).select("-userId")
  if (!shipment) return sendError(res, "Tracking ID not found", 404)
  sendSuccess(res, "Shipment tracked", { shipment })
})
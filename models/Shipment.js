import mongoose from "mongoose"

const trackingHistorySchema = new mongoose.Schema({
  status:    { type: String, required: true },
  location:  { type: String, default: "" },
  message:   { type: String, default: "" },
  timestamp: { type: Date, default: Date.now },
})

const shipmentSchema = new mongoose.Schema({
  userId:            { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  trackingId:        { type: String, unique: true },
  senderName:        { type: String, required: true },
  senderPhone:       { type: String, required: true },
  senderAddress:     { type: String, required: true },
  receiverName:      { type: String, required: true },
  receiverPhone:     { type: String, required: true },
  receiverAddress:   { type: String, required: true },
  courier:           { type: String, default: "Delhivery" },
  weight:            { type: Number, required: true },
  shipmentType:      { type: String, default: "standard" },
  paymentMode:       { type: String, default: "prepaid" },
  price:             { type: Number, default: 0 },
  status:            {
    type: String,
    enum: ["pending","pickup_scheduled","picked_up","in_transit","out_for_delivery","delivered","cancelled"],
    default: "pending"
  },
  trackingHistory:   [trackingHistorySchema],
  estimatedDelivery: { type: Date },
}, { timestamps: true })

export default mongoose.model("Shipment", shipmentSchema)
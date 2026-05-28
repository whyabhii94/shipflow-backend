import mongoose from "mongoose"

const walletTransactionSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  type:      { type: String, enum: ["credit","debit"], required: true },
  amount:    { type: Number, required: true },
  status:    { type: String, enum: ["success","failed","pending"], default: "success" },
  reference: { type: String, default: "" },
  desc:      { type: String, default: "" },
}, { timestamps: true })

export default mongoose.model("WalletTransaction", walletTransactionSchema)
import User              from "../models/User.js"
import WalletTransaction from "../models/WalletTransaction.js"
import asyncHandler      from "../middleware/asyncHandler.js"
import { sendSuccess, sendError } from "../utils/response.js"

// @GET /api/wallet
export const getWallet = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("walletBalance name")
  sendSuccess(res, "Wallet fetched", { balance: user.walletBalance })
})

// @POST /api/wallet/recharge
export const rechargeWallet = asyncHandler(async (req, res) => {
  const { amount } = req.body
  if (!amount || amount <= 0)
    return sendError(res, "Invalid amount")

  const user = await User.findById(req.user._id)
  user.walletBalance += Number(amount)
  await user.save()

  await WalletTransaction.create({
    userId:    req.user._id,
    type:      "credit",
    amount:    Number(amount),
    status:    "success",
    reference: `RECHARGE-${Date.now()}`,
    desc:      "Wallet Recharge",
  })

  sendSuccess(res, "Wallet recharged", { balance: user.walletBalance })
})

// @GET /api/wallet/transactions
export const getTransactions = asyncHandler(async (req, res) => {
  const transactions = await WalletTransaction.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .limit(50)
  sendSuccess(res, "Transactions fetched", { transactions })
})
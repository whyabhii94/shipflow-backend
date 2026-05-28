import User from "../models/User.js"
import asyncHandler from "../middleware/asyncHandler.js"
import { generateAccessToken, generateRefreshToken } from "../utils/generateToken.js"
import { sendSuccess, sendError } from "../utils/response.js"

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: 7 * 24 * 60 * 60 * 1000,
}

// @POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body

  if (!name || !email || !password)
    return sendError(res, "Please fill all fields")

  const exists = await User.findOne({ email })
  if (exists) return sendError(res, "Email already registered")

  const user = await User.create({ name, email, password, phone })

  const accessToken  = generateAccessToken(user._id)
  const refreshToken = generateRefreshToken(user._id)

  user.refreshToken = refreshToken
  await user.save()

  res.cookie("accessToken",  accessToken,  cookieOptions)
  res.cookie("refreshToken", refreshToken, cookieOptions)

  sendSuccess(res, "Registered successfully", {
    user: {
      _id:   user._id,
      name:  user.name,
      email: user.email,
      role:  user.role,
    },
    accessToken,
  }, 201)
})

// @POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body

  if (!email || !password)
    return sendError(res, "Please provide email and password")

  const user = await User.findOne({ email })
  if (!user || !(await user.matchPassword(password)))
    return sendError(res, "Invalid email or password", 401)

  const accessToken  = generateAccessToken(user._id)
  const refreshToken = generateRefreshToken(user._id)

  user.refreshToken = refreshToken
  await user.save()

  res.cookie("accessToken",  accessToken,  cookieOptions)
  res.cookie("refreshToken", refreshToken, cookieOptions)

  sendSuccess(res, "Login successful", {
    user: {
      _id:           user._id,
      name:          user.name,
      email:         user.email,
      role:          user.role,
      walletBalance: user.walletBalance,
    },
    accessToken,
  })
})

// @POST /api/auth/logout
export const logout = asyncHandler(async (req, res) => {
  res.clearCookie("accessToken")
  res.clearCookie("refreshToken")
  sendSuccess(res, "Logged out successfully")
})

// @GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("-password -refreshToken")
  sendSuccess(res, "User fetched", { user })
})

// @PUT /api/auth/update-profile
export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
  const { name, phone } = req.body
  if (name)  user.name  = name
  if (phone) user.phone = phone
  await user.save()
  sendSuccess(res, "Profile updated", { user })
})

// @PUT /api/auth/change-password
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body
  const user = await User.findById(req.user._id)

  if (!(await user.matchPassword(currentPassword)))
    return sendError(res, "Current password is incorrect")

  user.password = newPassword
  await user.save()
  sendSuccess(res, "Password changed successfully")
})
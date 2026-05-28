import jwt from "jsonwebtoken"
import User from "../models/User.js"
import asyncHandler from "./asyncHandler.js"

export const protect = asyncHandler(async (req, res, next) => {
  let token

  if (req.headers.authorization?.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1]
  } else if (req.cookies?.accessToken) {
    token = req.cookies.accessToken
  }

  if (!token) {
    res.status(401)
    throw new Error("Not authorized, no token")
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET)
  req.user = await User.findById(decoded.id).select("-password")

  if (!req.user) {
    res.status(401)
    throw new Error("User not found")
  }

  next()
})

export const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    res.status(403)
    throw new Error("Admin access only")
  }
  next()
}
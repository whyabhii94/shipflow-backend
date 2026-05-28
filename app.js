import express      from "express"
import cors         from "cors"
import helmet       from "helmet"
import morgan       from "morgan"
import cookieParser from "cookie-parser"
import rateLimit    from "express-rate-limit"

import authRoutes     from "./routes/authRoutes.js"
import shipmentRoutes from "./routes/shipmentRoutes.js"
import walletRoutes   from "./routes/walletRoutes.js"
import adminRoutes    from "./routes/adminRoutes.js"

import { errorHandler, notFound } from "./middleware/errorMiddleware.js"

const app = express()

// Security
app.use(helmet())
app.use(cors({
  origin:      process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
}))

// Rate Limiting
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      100,
  message:  "Too many requests, please try again later.",
}))

// Body Parsing
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

// Logging
if (process.env.NODE_ENV === "development") app.use(morgan("dev"))

// Routes
app.use("/api/auth",      authRoutes)
app.use("/api/shipments", shipmentRoutes)
app.use("/api/wallet",    walletRoutes)
app.use("/api/admin",     adminRoutes)

// Health Check
app.get("/", (req, res) => res.json({ message: "🚢 ShipFlow API Running!" }))

// Error Handling
app.use(notFound)
app.use(errorHandler)

export default app
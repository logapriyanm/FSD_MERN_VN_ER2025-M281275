import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import setupPassport from "./auth/passport.js";
import authRouter from "./routes/authRoutes.js";
import flightRouter from "./routes/flightRoutes.js";
import userRouter from "./routes/userRoutes.js";
import adminRouter from "./routes/adminRoutes.js";
import paymentRouter from "./routes/paymentRoutes.js";

import { signUp, login } from "./controllers/authController.js";
import { searchFlights } from "./controllers/flightController.js";

dotenv.config();

const app = express();

/* =====================================================
   STRIPE WEBHOOK (MUST BE FIRST – RAW BODY)
===================================================== */
app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const { handleStripeWebhook } = await import(
      "./controllers/paymentController.js"
    );
    handleStripeWebhook(req, res);
  }
);

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);

    const allowedOrigins = [
      "http://localhost:5173",
      "https://flightticket-booking.onrender.com"
    ];

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true
}));


/* =====================================================
   BODY PARSERS
===================================================== */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* =====================================================
   PASSPORT AUTH
===================================================== */
setupPassport(app);

/* =====================================================
   HEALTH CHECK
===================================================== */
app.get("/", (req, res) => {
  res.json({ message: "FlyNow API is running!" });
});

/* =====================================================
   AUTH ROUTES
===================================================== */
app.post("/user/signup", signUp);
app.post("/user/login", login);

/* =====================================================
   OAUTH ROUTES
===================================================== */
app.use("/auth", authRouter);

/* =====================================================
   API ROUTES
===================================================== */
app.use("/api/flights", flightRouter);
app.use("/api/user", userRouter);
app.use("/api/admin", adminRouter);
app.use("/api/payments", paymentRouter);

/* =====================================================
   PUBLIC SEARCH ROUTE
===================================================== */
app.post("/api/flights/search", searchFlights);

/* =====================================================
   DATABASE + SERVER START
===================================================== */
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ Connected to MongoDB");
    app.listen(PORT, () =>
      console.log(`🚀 Server listening on port ${PORT}`)
    );
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  });

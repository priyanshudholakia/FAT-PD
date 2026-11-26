import express from "express";
import cors from "cors";
import flightRoutes from "./routes/flights.js";
import authRoutes from "./routes/auth.js";
import supportRoutes from "./routes/support.js";

const app = express();

// Standard middlewares
app.use(cors());
app.use(express.json());

// Root route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Trip Backend API is running",
    timestamp: new Date()
  });
});

// Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date() });
});

app.use("/api/flights", flightRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/support", supportRoutes);

// Fallback Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

export default app;

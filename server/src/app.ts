
import express from "express";
import cors from "cors";
import { errorMiddleware } from "./middleware/error.middleware.js";
import authRoutes from "./routes/auth.routes.js";

import campaignRoutes from "./routes/campaign.routes.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "EDMO 360 API is running",
  });
});

app.use("/api/campaigns", campaignRoutes);
app.use(errorMiddleware);
export default app;

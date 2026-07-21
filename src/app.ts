import express from "express";
import { createOrder, getOrderHistory } from "./controller/orderController";

const app = express();

// explicit parser middleware
app.use(express.json());

// simple status check
app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK" });
});

// versioned public endpoints
app.post("/api/v1/orders", createOrder);
app.get("/api/v1/orders/history", getOrderHistory);

export default app;

import { Request, Response } from "express";
import { orderService } from "../services/orderService";

export const createOrder = async (req: Request, res: Response) => {
  // Records the exact timestamp as the request enters the controller.
  const startTime = performance.now();

  try {
    const result = orderService.processOrder(req.body);

    const duration = (performance.now() - startTime).toFixed(2);
    console.log(`[POST] /api/v1/orders - Success - Time taken: ${duration}ms`);

    return res.status(201).json(result);
  } catch (err: any) {
    const duration = (performance.now() - startTime).toFixed(2);
    console.error(
      `[POST] /api/v1/orders - Error [${duration}ms]: ${err.message}`,
    );
    return res.status(400).json({ error: err.message });
  }
};

export const getOrderHistory = async (req: Request, res: Response) => {
  const startTime = performance.now();

  try {
    const history = orderService.getHistory();

    const duration = (performance.now() - startTime).toFixed(2);
    console.log(
      `[GET] /api/v1/orders/history - Success - Time taken: ${duration}ms`,
    );

    return res.status(200).json(history);
  } catch (err: any) {
    const duration = (performance.now() - startTime).toFixed(2);
    console.error(
      `[GET] /api/v1/orders/history - Error [${duration}ms]: ${err.message}`,
    );
    return res
      .status(500)
      .json({ error: "Internal server error reading historic ledger" });
  }
};

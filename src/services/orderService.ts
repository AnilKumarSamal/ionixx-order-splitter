import { config } from "../config/appConfig";
import { orderStore } from "../repository/orderStore";
import { OrderInput, OrderResult, StockExecution } from "../types";

export class OrderService {
  public processOrder(input: OrderInput): OrderResult {
    // 1. validation
    this.validateInput(input);

    const executionDate = this.calculateExecutionTime();
    const allocations: StockExecution[] = [];

    for (const item of input.portfolio) {
      // default price fallback if user didn't pass market price
      const stockPrice = item.marketPrice ?? config.DEFAULT_STOCK_PRICE;

      const targetAmount =
        (item.allocationPercentage / 100) * input.totalAmount;

      // calculate shares using  precision from config
      const exactQty = targetAmount / stockPrice;
      const rawQtyStr = exactQty.toFixed(config.QUANTITY_DECIMAL_PLACES);
      const roundedQty = parseFloat(rawQtyStr);

      const actulCost = roundedQty * stockPrice;

      allocations.push({
        symbol: item.symbol,
        allocatedAmount: parseFloat(targetAmount.toFixed(2)),
        actualCost: parseFloat(actulCost.toFixed(2)), // maps back correctly
        quantity: roundedQty,
        stockPrice: stockPrice,
      });
    }

    // quick random string for id generation
    const orderId = `ord_${Math.random().toString(36).substring(2, 11)}`;

    const orderResult: OrderResult = {
      orderId,
      orderType: input.orderType,
      totalRequestedAmount: input.totalAmount,
      executionSchedule: executionDate.toISOString(),
      breakdown: allocations,
    };

    // save to local memory map
    orderStore.save(orderResult);

    return orderResult;
  }

  public getHistory() {
    return orderStore.getAll();
  }

  private validateInput(input: OrderInput): void {
    if (!input.portfolio || input.portfolio.length === 0) {
      throw new Error("Portfolio allocation cannot be empty.");
    }
    if (input.totalAmount <= 0) {
      throw new Error("Investment capital total must be greater than zero.");
    }

    // check if it adds up to 100% or not
    const totalAlloc = input.portfolio.reduce(
      (sum, item) => sum + item.allocationPercentage,
      0,
    );

    // float precision fix for JS math
    if (Math.abs(totalAlloc - 100) > 0.001) {
      throw new Error(
        `Total portfolio allocation must equal 100%. Got: ${totalAlloc}%`,
      );
    }
  }

  // todo: handle specific trading hour timezones later if needed
  private calculateExecutionTime(): Date {
    const now = new Date();
    const dayOfWeek = now.getDay(); // i am considering 0 is sun, 6 is sat

    const executionTime = new Date(now.getTime());

    // weekend logic - shift to next monday
    if (dayOfWeek === 6) {
      executionTime.setDate(now.getDate() + 2);
    } else if (dayOfWeek === 0) {
      executionTime.setDate(now.getDate() + 1);
    }

    return executionTime;
  }
}

export const orderService = new OrderService();

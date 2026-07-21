import { describe, it, expect, beforeEach } from "vitest";
import { orderService } from "../services/orderService";
import { orderStore } from "../repository/orderStore";
import { OrderInput } from "../types";

describe("OrderService", () => {
  // Clear in-memory store before each test run
  beforeEach(() => {
    // @ts-ignore
    orderStore.db = [];
  });

  it("should correctly split orders based on default $100 stock price", () => {
    const input: OrderInput = {
      totalAmount: 100,
      orderType: "BUY",
      portfolio: [
        { symbol: "AAPL", allocationPercentage: 60 },
        { symbol: "TSLA", allocationPercentage: 40 },
      ],
    };

    const result = orderService.processOrder(input);

    expect(result).toBeDefined();
    expect(result.orderId).toMatch(/^ord_/);
    expect(result.totalRequestedAmount).toBe(100);
    expect(result.breakdown.length).toBe(2);

    const aapl = result.breakdown.find((s) => s.symbol === "AAPL");
    expect(aapl?.allocatedAmount).toBe(60);
    expect(aapl?.quantity).toBe(0.6); // 60 / 100 = 0.6
    expect(aapl?.stockPrice).toBe(100);

    const tsla = result.breakdown.find((s) => s.symbol === "TSLA");
    expect(tsla?.allocatedAmount).toBe(40);
    expect(tsla?.quantity).toBe(0.4); // 40 / 100 = 0.4
  });

  it("should prioritize partner passed market price over default price", () => {
    const input: OrderInput = {
      totalAmount: 200,
      orderType: "BUY",
      portfolio: [
        { symbol: "AAPL", allocationPercentage: 50, marketPrice: 50 }, // $100 allocation -> 2 shares
        { symbol: "MSFT", allocationPercentage: 50 }, // $100 allocation -> $100 default price -> 1 share
      ],
    };

    const result = orderService.processOrder(input);

    const aapl = result.breakdown.find((s) => s.symbol === "AAPL");
    expect(aapl?.stockPrice).toBe(50);
    expect(aapl?.quantity).toBe(2);

    const msft = result.breakdown.find((s) => s.symbol === "MSFT");
    expect(msft?.stockPrice).toBe(100);
    expect(msft?.quantity).toBe(1);
  });

  it("should throw an error if portfolio allocation does not equal 100%", () => {
    const invalidInput: OrderInput = {
      totalAmount: 100,
      orderType: "BUY",
      portfolio: [
        { symbol: "AAPL", allocationPercentage: 50 },
        { symbol: "TSLA", allocationPercentage: 30 }, // Totals 80%
      ],
    };

    expect(() => orderService.processOrder(invalidInput)).toThrow(
      "Total portfolio allocation must equal 100%. Got: 80%",
    );
  });

  it("should throw an error if total investment amount is invalid", () => {
    const invalidInput: OrderInput = {
      totalAmount: 0,
      orderType: "BUY",
      portfolio: [{ symbol: "AAPL", allocationPercentage: 100 }],
    };

    expect(() => orderService.processOrder(invalidInput)).toThrow(
      "Investment capital total must be greater than zero.",
    );
  });

  it("should save processed order into history store", () => {
    const input: OrderInput = {
      totalAmount: 100,
      orderType: "BUY",
      portfolio: [{ symbol: "AAPL", allocationPercentage: 100 }],
    };

    orderService.processOrder(input);
    const history = orderService.getHistory();

    expect(history.length).toBe(1);
    expect(history[0].totalRequestedAmount).toBe(100);
  });
});

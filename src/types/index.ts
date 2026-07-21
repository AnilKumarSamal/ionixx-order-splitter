export type OrderAction = "BUY" | "SELL"; // this can be constatnt

export interface PortfolioItem {
  symbol: string;
  allocationPercentage: number;
  marketPrice?: number; // optional, takes priority if passed
}

export interface OrderInput {
  totalAmount: number;
  orderType: OrderAction;
  portfolio: PortfolioItem[];
}

export interface StockExecution {
  symbol: string;
  allocatedAmount: number;
  actualCost: number;
  quantity: number;
  stockPrice: number;
}

export interface OrderResult {
  orderId: string;
  orderType: OrderAction;
  totalRequestedAmount: number;
  executionSchedule: string;
  breakdown: StockExecution[];
}

// Data store types
export interface HistoricOrder extends OrderResult {
  createdAt: string;
}

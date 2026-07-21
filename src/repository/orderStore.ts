import { HistoricOrder } from "../types";

export class OrderRepository {
  // data won't survive system restart as requested
  private db: HistoricOrder[] = [];

  public save(order: Omit<HistoricOrder, "createdAt">): HistoricOrder {
    const record: HistoricOrder = {
      ...order,
      createdAt: new Date().toISOString(),
    };
    this.db.push(record);
    return record;
  }

  public getAll(): HistoricOrder[] {
    // return copy so original array isn't mutated by accident
    return [...this.db];
  }
}

export const orderStore = new OrderRepository();

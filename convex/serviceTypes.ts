import type { Doc } from "../convex/_generated/dataModel";
export type Service = Doc<"services">;
export type ServiceInput = Pick<
  Service,
  | "customerName"
  | "contact"
  | "title"
  | "make"
  | "model"
  | "description"
  | "status"
  | "priority"
  | "price"
  | "partsCost"
  | "laborCost"
  | "amountPaid"
  | "invoiceRequested"
>;
export type View =
  "Pending" | "Completed Services" | "Log by Make" | "All" | "List";
export const money = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    cents / 100,
  );
export const emptyService: ServiceInput = {
  customerName: "",
  contact: "",
  title: "",
  make: "",
  model: "",
  description: "",
  status: "Pending",
  priority: "Normal",
  price: 0,
  partsCost: 0,
  laborCost: 0,
  amountPaid: 0,
  invoiceRequested: false,
};

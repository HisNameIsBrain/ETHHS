import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
export const status = v.union(
  v.literal("Pending"),
  v.literal("In progress"),
  v.literal("Completed"),
);
export const priority = v.union(
  v.literal("Low"),
  v.literal("Normal"),
  v.literal("High"),
  v.literal("Urgent"),
);
export default defineSchema({
  services: defineTable({
    customerName: v.string(),
    contact: v.string(),
    title: v.string(),
    make: v.string(),
    model: v.string(),
    description: v.string(),
    status,
    priority,
    price: v.number(),
    partsCost: v.number(),
    laborCost: v.number(),
    amountPaid: v.number(),
    invoiceRequested: v.boolean(),
    updatedAt: v.number(),
    completedAt: v.optional(v.number()),
  })
    .index("by_status", ["status"])
    .index("by_make", ["make"]),
  reservations: defineTable({
    name: v.string(),
    contactMethod: v.union(v.literal("email"), v.literal("phone")),
    contact: v.string(),
    device: v.string(),
    createdAt: v.number(),
    acceptedAt: v.optional(v.number()),
  }),
});

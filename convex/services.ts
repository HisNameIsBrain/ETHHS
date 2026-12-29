import {
  query,
  mutation,
  type QueryCtx,
  type MutationCtx,
} from "./_generated/server";
import { v } from "convex/values";
import { status, priority } from "./schema";
async function requireStaff(ctx: QueryCtx | MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();

  if (!identity) {
    throw new Error("Authentication required");
  }

  if (identity.role !== "staff") {
    throw new Error("Staff access required");
  }

  return identity;
}
const fields = {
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
};
function validate(a: {
  title: string;
  price: number;
  partsCost: number;
  laborCost: number;
  amountPaid: number;
}) {
  if (!a.title.trim()) throw new Error("Service title required");
  for (const n of [a.price, a.partsCost, a.laborCost, a.amountPaid])
    if (!Number.isSafeInteger(n) || n < 0)
      throw new Error("Amounts must be nonnegative integer cents");
  if (a.amountPaid > a.price) throw new Error("Payment exceeds invoice total");
}
export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireStaff(ctx);
    return ctx.db.query("services").order("desc").collect();
  },
});
export const create = mutation({
  args: fields,
  handler: async (ctx, a) => {
    await requireStaff(ctx);
    validate(a);
    return ctx.db.insert("services", {
      ...a,
      updatedAt: Date.now(),
      completedAt: a.status === "Completed" ? Date.now() : undefined,
    });
  },
});
export const update = mutation({
  args: { id: v.id("services"), ...fields },
  handler: async (ctx, { id, ...a }) => {
    await requireStaff(ctx);
    validate(a);
    const old = await ctx.db.get(id);
    if (!old) throw new Error("Service not found");
    await ctx.db.patch(id, {
      ...a,
      updatedAt: Date.now(),
      completedAt:
        a.status === "Completed" ? (old.completedAt ?? Date.now()) : undefined,
    });
  },
});
export const setStatus = mutation({
  args: { id: v.id("services"), status },
  handler: async (ctx, a) => {
    await requireStaff(ctx);
    const old = await ctx.db.get(a.id);
    if (!old) throw new Error("Service not found");
    await ctx.db.patch(a.id, {
      status: a.status,
      updatedAt: Date.now(),
      completedAt:
        a.status === "Completed" ? (old.completedAt ?? Date.now()) : undefined,
    });
  },
});
export const requests = query({
  args: {},
  handler: async (ctx) => {
    await requireStaff(ctx);
    return (await ctx.db.query("reservations").order("desc").collect()).filter(
      (r) => !r.acceptedAt,
    );
  },
});
export const acceptRequest = mutation({
  args: { id: v.id("reservations") },
  handler: async (ctx, { id }) => {
    await requireStaff(ctx);
    const r = await ctx.db.get(id);
    if (!r || r.acceptedAt) throw new Error("Request unavailable");
    await ctx.db.insert("services", {
      customerName: r.name,
      contact: r.contact,
      title: r.device || "New device service",
      make: "",
      model: r.device,
      description: "Incoming reservation",
      status: "Pending",
      priority: "Normal",
      price: 0,
      partsCost: 0,
      laborCost: 0,
      amountPaid: 0,
      invoiceRequested: true,
      updatedAt: Date.now(),
    });
    await ctx.db.patch(id, { acceptedAt: Date.now() });
  },
});

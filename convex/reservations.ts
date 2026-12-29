import { mutation } from "./_generated/server";
import { v } from "convex/values";
export const submit = mutation({
  args: {
    name: v.string(),
    contactMethod: v.union(v.literal("email"), v.literal("phone")),
    contact: v.string(),
    device: v.optional(v.string()),
  },
  handler: async (ctx, a) => {
    const name = a.name.trim(),
      contact = a.contact.trim(),
      device = (a.device ?? "").trim();
    if (
      !name ||
      name.length > 100 ||
      !contact ||
      contact.length > 200 ||
      device.length > 200
    )
      throw new Error("Invalid reservation details");
    if (
      a.contactMethod === "email" &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)
    )
      throw new Error("Invalid email");
    if (a.contactMethod === "phone" && !/^[+\d().\s-]{7,30}$/.test(contact))
      throw new Error("Invalid phone");
    await ctx.db.insert("reservations", {
      name,
      contactMethod: a.contactMethod,
      contact,
      device,
      createdAt: Date.now(),
    });
  },
});

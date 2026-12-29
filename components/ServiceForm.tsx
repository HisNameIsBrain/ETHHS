"use client";
import { useState } from "react";
import { emptyService, type ServiceInput } from "@/components/serviceTypes";
export default function ServiceForm({
  initial,
  onSave,
  onClose,
}: {
  initial?: ServiceInput;
  onSave: (data: ServiceInput) => Promise<void>;
  onClose: () => void;
}) {
  const [data, setData] = useState(initial ?? emptyService);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const input =
    "w-full rounded-lg border border-white/10 bg-neutral-900 p-2 text-sm";
  return (
    <form
      className="rounded-xl border border-white/10 bg-neutral-800 p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        try {
          await onSave(data);
          onClose();
        } catch (e) {
          setError(e instanceof Error ? e.message : "Save failed");
        } finally {
          setBusy(false);
        }
      }}
    >
      <h2 className="mb-4 font-semibold">
        {initial ? "Edit service" : "New service"}
      </h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {(
          [
            "title",
            "customerName",
            "contact",
            "make",
            "model",
            "description",
          ] as const
        ).map((k) => (
          <label key={k} className="text-xs text-neutral-300">
            {k}
            <input
              className={input}
              required={k === "title"}
              value={data[k]}
              onChange={(e) => setData({ ...data, [k]: e.target.value })}
            />
          </label>
        ))}
        {(["price", "partsCost", "laborCost", "amountPaid"] as const).map(
          (k) => (
            <label key={k} className="text-xs text-neutral-300">
              {k} (USD)
              <input
                type="number"
                min="0"
                step="0.01"
                required
                className={input}
                value={data[k] / 100}
                onChange={(e) =>
                  setData({
                    ...data,
                    [k]: Math.round(Number(e.target.value) * 100),
                  })
                }
              />
            </label>
          ),
        )}
        <label>
          Status
          <select
            className={input}
            value={data.status}
            onChange={(e) =>
              setData({
                ...data,
                status: e.target.value as ServiceInput["status"],
              })
            }
          >
            {["Pending", "In progress", "Completed"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Priority
          <select
            className={input}
            value={data.priority}
            onChange={(e) =>
              setData({
                ...data,
                priority: e.target.value as ServiceInput["priority"],
              })
            }
          >
            {["Low", "Normal", "High", "Urgent"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={data.invoiceRequested}
            onChange={(e) =>
              setData({ ...data, invoiceRequested: e.target.checked })
            }
          />{" "}
          Invoice requested
        </label>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-red-300">
          {error}
        </p>
      )}
      <div className="mt-4 flex gap-3">
        <button
          disabled={busy}
          className="rounded bg-white px-4 py-2 text-black"
        >
          {busy ? "Saving…" : "Save"}
        </button>
        <button type="button" onClick={onClose}>
          Cancel
        </button>
      </div>
    </form>
  );
}

"use client";
import { useState } from "react";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "../convex/_generated/api";
import { UserButton } from "@clerk/nextjs";
import { Plus, Search } from "lucide-react";
import ServiceCard from "./ServiceCard";
import ServiceForm from "./ServiceForm";
import ServiceNavigation from "./ServiceNavigation";
import ServiceStatistics from "./ServiceStatistics";
import {
  money,
  type Service,
  type ServiceInput,
  type View,
} from "@/components/serviceTypes";
export default function ServiceDashboard() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const services = useQuery(api.services.list, isAuthenticated ? {} : "skip");
  const requests = useQuery(
    api.services.requests,
    isAuthenticated ? {} : "skip",
  );
  const create = useMutation(api.services.create),
    update = useMutation(api.services.update),
    setStatus = useMutation(api.services.setStatus),
    accept = useMutation(api.services.acceptRequest);
  const [view, setView] = useState<View>("Pending"),
    [search, setSearch] = useState(""),
    [editing, setEditing] = useState<Service | null>(null),
    [form, setForm] = useState(false),
    [error, setError] = useState("");
  async function action(fn: () => Promise<unknown>) {
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action failed");
    }
  }
  if (isLoading) return <p className="p-6">Connecting…</p>;
  if (!isAuthenticated) return <p className="p-6">Staff sign-in required.</p>;
  if (!services || !requests) return <p className="p-6">Loading services…</p>;
  const rows = services.filter((s) =>
    [s.title, s.make, s.model, s.customerName, s.description]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  const completed = rows.filter((s) => s.status === "Completed");
  const rank = { Urgent: 0, High: 1, Normal: 2, Low: 3 };
  const card = (s: Service) => (
    <ServiceCard
      key={s._id}
      service={s}
      onEdit={() => {
        setEditing(s);
        setForm(true);
      }}
      onStatus={(status) => void action(() => setStatus({ id: s._id, status }))}
    />
  );
  const save = async (data: ServiceInput) => {
    if (editing) await update({ id: editing._id, ...data });
    else await create(data);
  };
  const initial = editing
    ? (Object.fromEntries(
        [
          "customerName",
          "contact",
          "title",
          "make",
          "model",
          "description",
          "status",
          "priority",
          "price",
          "partsCost",
          "laborCost",
          "amountPaid",
          "invoiceRequested",
        ].map((k) => [k, editing[k as keyof Service]]),
      ) as ServiceInput)
    : undefined;
  return (
    <main className="min-h-dvh bg-[#171717] p-4 text-neutral-200 sm:p-8">
      <div className="mx-auto max-w-7xl space-y-5">
        <header className="flex items-center gap-3">
          <div className="flex-1">
            <p className="text-xs tracking-widest text-neutral-500">
              ETECHHUB HOST STAND
            </p>
            <h1 className="text-2xl font-semibold">Service Management</h1>
          </div>
          <UserButton />
          <button
            onClick={() => {
              setEditing(null);
              setForm(true);
            }}
            className="flex items-center gap-1 rounded-lg bg-neutral-800 px-3 py-2"
          >
            <Plus size={16} /> New
          </button>
        </header>
        <ServiceStatistics services={services} />
        <ServiceNavigation view={view} onChange={setView} />
        <label className="flex max-w-sm items-center gap-2 rounded-lg border border-white/10 px-3 py-2">
          <Search size={16} />
          <input
            className="w-full bg-transparent outline-none"
            placeholder="Search services"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        {error && (
          <p role="alert" className="text-red-300">
            {error}
          </p>
        )}
        {form && (
          <ServiceForm
            key={editing ? editing._id : "new"}
            initial={initial}
            onSave={save}
            onClose={() => setForm(false)}
          />
        )}
        {view === "Pending" && requests.length > 0 && (
          <section className="space-y-2">
            <h2 className="font-semibold">Incoming invoice requests</h2>
            {requests.map((r) => (
              <div
                key={r._id}
                className="flex flex-wrap items-center gap-3 rounded-lg bg-neutral-800 p-3"
              >
                <div className="flex-1">
                  {r.name} · {r.device || "Device unspecified"}
                  <p className="text-xs text-neutral-400">{r.contact}</p>
                </div>
                <button
                  onClick={() => void action(() => accept({ id: r._id }))}
                  className="rounded bg-neutral-700 px-3 py-2"
                >
                  Accept request
                </button>
              </div>
            ))}
          </section>
        )}
        {(view === "Pending" || view === "Completed Services") && (
          <div className="flex items-start gap-3 overflow-x-auto pb-4">
            {(view === "Pending"
              ? ["Pending", "In progress", "Completed"]
              : ["Completed"]
            ).map((status) => (
              <section
                key={status}
                className={`w-60 shrink-0 space-y-3 rounded-xl p-3 ${status === "Completed" ? "bg-[#1c2822]" : status === "In progress" ? "bg-[#1b222d]" : "bg-[#29251f]"}`}
              >
                <h2
                  className={
                    status === "Completed"
                      ? "text-emerald-400"
                      : status === "In progress"
                        ? "text-blue-400"
                        : "text-amber-300"
                  }
                >
                  {status} · {rows.filter((s) => s.status === status).length}
                </h2>
                {rows.filter((s) => s.status === status).map(card)}
                {status === "Pending" && (
                  <button
                    onClick={() => {
                      setEditing(null);
                      setForm(true);
                    }}
                    className="w-full rounded-lg border border-white/10 p-2 text-left text-blue-400"
                  >
                    + New service
                  </button>
                )}
              </section>
            ))}
          </div>
        )}
        {view === "Log by Make" &&
          [...new Set(completed.map((s) => s.make || "Unknown"))]
            .sort()
            .map((make) => (
              <section key={make}>
                <h2 className="mb-3 font-semibold">{make}</h2>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {completed
                    .filter((s) => (s.make || "Unknown") === make)
                    .sort(
                      (a, b) =>
                        rank[a.priority] - rank[b.priority] ||
                        a.model.localeCompare(b.model),
                    )
                    .map(card)}
                </div>
              </section>
            ))}
        {view === "All" && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {rows.map(card)}
          </div>
        )}
        {view === "List" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr>
                  {["Service", "Make", "Status", "Due", "Paid", "Profit"].map(
                    (h) => (
                      <th key={h} className="p-3 text-neutral-400">
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => (
                  <tr key={s._id} className="border-t border-white/10">
                    <td className="p-3">
                      <button
                        onClick={() => {
                          setEditing(s);
                          setForm(true);
                        }}
                      >
                        {s.title}
                      </button>
                    </td>
                    <td>{s.make}</td>
                    <td>{s.status}</td>
                    <td>{money(s.price - s.amountPaid)}</td>
                    <td>{money(s.amountPaid)}</td>
                    <td>{money(s.price - s.partsCost - s.laborCost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}

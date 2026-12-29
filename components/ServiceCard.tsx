import { Pencil, RotateCcw } from "lucide-react";
import { money, type Service } from "@/components/serviceTypes";
export default function ServiceCard({
  service: s,
  onEdit,
  onStatus,
}: {
  service: Service;
  onEdit: () => void;
  onStatus: (status: Service["status"]) => void;
}) {
  return (
    <article
      className={`rounded-xl p-3 text-sm ${s.status === "Completed" ? "bg-[#24372e]" : s.status === "In progress" ? "bg-[#243040]" : "bg-[#332d24]"}`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-neutral-100">{s.title}</h3>
        <button aria-label="Edit service" onClick={onEdit}>
          <Pencil size={15} />
        </button>
      </div>
      <p className="mt-2 text-xs text-neutral-400">
        {s.model} · {s.priority}
      </p>
      <p className="my-3 whitespace-pre-wrap text-neutral-200">
        {s.description}
      </p>
      <span className="rounded bg-white/10 px-2 py-1 text-xs">
        {s.make || "Unknown make"}
      </span>
      <p className="mt-3 text-xs">
        {s.invoiceRequested ? "Invoice requested · " : ""}
        {s.amountPaid === s.price && s.price > 0
          ? "Paid"
          : `Due ${money(s.price - s.amountPaid)}`}
      </p>
      <div className="mt-3 flex items-center gap-2">
        <select
          aria-label="Service status"
          value={s.status}
          onChange={(e) => onStatus(e.target.value as Service["status"])}
          className="min-w-0 rounded bg-black/30 p-1 text-xs"
        >
          <option>Pending</option>
          <option>In progress</option>
          <option>Completed</option>
        </select>
        {s.status === "Completed" && (
          <button
            onClick={() => onStatus("In progress")}
            title="Reopen service"
          >
            <RotateCcw size={15} />
          </button>
        )}
      </div>
    </article>
  );
}

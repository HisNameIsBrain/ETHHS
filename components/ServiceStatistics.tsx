import { money, type Service } from "@/components/serviceTypes";
export default function ServiceStatistics({
  services,
}: {
  services: Service[];
}) {
  const due = services.reduce(
      (n, s) => n + Math.max(0, s.price - s.amountPaid),
      0,
    ),
    paid = services.reduce((n, s) => n + s.amountPaid, 0),
    profit = services
      .filter((s) => s.status === "Completed")
      .reduce((n, s) => n + s.price - s.partsCost - s.laborCost, 0);
  return (
    <div className="grid grid-cols-3 gap-2">
      {[
        ["Due", due, "text-amber-300"],
        ["Paid", paid, "text-emerald-300"],
        ["(+/-) Profit", profit, "text-blue-300"],
      ].map(([label, value, color]) => (
        <div
          key={label}
          className="rounded-xl border border-white/10 bg-[#202020] p-3"
        >
          <p className="text-xs text-neutral-400">{label}</p>
          <p className={`mt-2 break-all text-lg font-semibold ${color}`}>
            {money(Number(value))}
          </p>
        </div>
      ))}
    </div>
  );
}

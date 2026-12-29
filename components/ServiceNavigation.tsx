import { Bell, CircleCheck, Cpu, Globe, List } from "lucide-react";
import type { View } from "./serviceTypes";
const tabs = [
  ["Pending", Bell],
  ["Completed Services", CircleCheck],
  ["Log by Make", Cpu],
  ["All", Globe],
  ["List", List],
] as const;
export default function ServiceNavigation({
  view,
  onChange,
}: {
  view: View;
  onChange: (v: View) => void;
}) {
  return (
    <nav className="flex flex-wrap gap-2" aria-label="Service views">
      {tabs.map(([name, Icon]) => (
        <button
          key={name}
          aria-pressed={view === name}
          onClick={() => onChange(name)}
          className={`flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium ${view === name ? "bg-neutral-800 text-white" : "text-neutral-400 hover:bg-neutral-800"}`}
        >
          <Icon size={16} />
          {name}
        </button>
      ))}
    </nav>
  );
}

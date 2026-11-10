import { useApp } from "../store";
import type { Device } from "../types";
import { cn } from "../utils/cn";
import { Icon, type IconName } from "./Icons";

const DEVICES: { id: Device; label: string; icon: IconName }[] = [
  { id: "phone", label: "Phone preview", icon: "phone" },
  { id: "tablet", label: "Tablet preview", icon: "tablet" },
  { id: "desktop", label: "Desktop preview", icon: "desktop" },
];

export default function Header() {
  const { active, device, setDevice, exportActive } = useApp();

  return (
    <header className="relative z-20 flex h-14 shrink-0 items-center gap-3 border-b border-white/10 bg-black/50 px-4 backdrop-blur-xl md:px-6">
      <div className="flex items-center gap-2.5">
        <span className="grid size-8 place-items-center rounded-lg bg-[linear-gradient(135deg,#ffd27a,#f7b733_45%,#c97a10)] text-black shadow-[0_0_18px_rgba(247,183,51,.35)]">
          <Icon name="sparkles" size={17} />
        </span>
        <div className="leading-tight">
          <p className="text-[15px] font-bold tracking-tight">MindStudio</p>
          <p className="hidden text-[11px] text-white/50 sm:block">AI app builder</p>
        </div>
      </div>

      <div className="mx-auto hidden min-w-0 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-white/70 md:flex">
        <span className="size-1.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
        <span className="max-w-[220px] truncate">{active.name}</span>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <div role="radiogroup" aria-label="Preview device" className="hidden items-center rounded-full border border-white/10 bg-white/[0.04] p-1 sm:flex">
          {DEVICES.map((d) => {
            const selected = device === d.id;
            return (
              <button
                key={d.id}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={d.label}
                title={d.label}
                onClick={() => setDevice(d.id)}
                className={cn(
                  "grid size-7 place-items-center rounded-full text-white/55 transition duration-200 hover:text-white",
                  selected && "bg-white text-black shadow-[0_2px_10px_rgba(0,0,0,.4)] hover:text-black",
                )}
              >
                <Icon name={d.icon} size={15} />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={exportActive}
          className="flex h-8 items-center gap-1.5 rounded-full border border-white/15 px-3 text-xs font-semibold text-white/85 transition duration-200 hover:border-white/40 hover:bg-white/10 active:scale-95"
        >
          <Icon name="download" size={14} />
          <span className="hidden sm:inline">Export JSON</span>
          <span className="sm:hidden">Export</span>
        </button>
      </div>
    </header>
  );
}

import { useRef, useState, type CSSProperties } from "react";
import { useApp } from "../store";
import { ACCENTS, SECTION_META, type AppSpec, type Device, type SectionId } from "../types";
import { cn } from "../utils/cn";
import { Icon } from "./Icons";
import Reveal from "./Reveal";
import { SECTIONS } from "./sections";

const DEVICE_META: Record<Device, { label: string; width: string; caption: string }> = {
  phone: { label: "Phone", width: "min(390px, 100%)", caption: "390 px" },
  tablet: { label: "Tablet", width: "min(768px, 100%)", caption: "768 px" },
  desktop: { label: "Desktop", width: "100%", caption: "Fluid width" },
};

export default function Preview() {
  const { active, device } = useApp();
  const meta = DEVICE_META[device];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between gap-3 px-4 pb-3 pt-4 md:px-6">
        <div className="flex items-center gap-2 text-xs font-medium text-white/60">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
          </span>
          Live preview · {meta.label}
        </div>
        <span className="text-xs tabular-nums text-white/40">{meta.caption}</span>
      </div>

      <div className="flex min-h-0 flex-1 justify-center px-3 pb-3 md:px-6 md:pb-6">
        <div
          style={{ width: meta.width }}
          className={cn(
            "flex min-h-0 flex-col self-stretch overflow-hidden bg-[#06080b] transition-[width] duration-500 ease-out",
            device === "desktop"
              ? "rounded-2xl border border-white/10"
              : "rounded-[34px] border-[7px] border-[#1b1e24] shadow-[0_30px_80px_-30px_rgba(0,0,0,.9)]",
          )}
        >
          <div className="@container scrollbar-thin min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <Site key={active.id} spec={active} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Site({ spec }: { spec: AppSpec }) {
  const { notify } = useApp();
  const rootRef = useRef<HTMLDivElement>(null);
  const [cart, setCart] = useState<string[]>([]);

  const goTo = (id: SectionId) => {
    rootRef.current?.querySelector<HTMLElement>(`#${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const addToCart = (title: string) => {
    setCart((items) => [...items, title]);
    notify(`${title} added to cart`);
  };

  const style = { "--accent": ACCENTS[spec.accent].hex } as CSSProperties;

  return (
    <div ref={rootRef} style={style} className="min-h-full bg-[#06080b] text-white">
      <SiteNav spec={spec} cartCount={cart.length} onNavigate={goTo} />

      {spec.sections.map((id) => {
        const Section = SECTIONS[id];
        if (!Section) return null;
        return (
          <Reveal key={id}>
            <Section spec={spec} onNavigate={goTo} onAddToCart={addToCart} cartItems={cart} />
          </Reveal>
        );
      })}

      <footer className="border-t border-white/[0.08] px-5 py-8 @md:px-10">
        <div className="flex flex-col gap-2 @md:flex-row @md:items-center @md:justify-between">
          <p className="text-sm font-bold">{spec.name}</p>
          <p className="text-xs text-white/45">
            © {new Date().getFullYear()} {spec.name}. Built with MindStudio.
          </p>
        </div>
      </footer>
    </div>
  );
}

function SiteNav({
  spec,
  cartCount,
  onNavigate,
}: {
  spec: AppSpec;
  cartCount: number;
  onNavigate: (id: SectionId) => void;
}) {
  const links = spec.sections.filter((id) => id !== "hero");

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#06080b]/80 backdrop-blur-xl">
      <div className="flex items-center gap-3 px-4 py-3 @md:px-10">
        <button
          type="button"
          onClick={() => onNavigate("hero")}
          className="flex min-w-0 shrink-0 items-center gap-2 text-sm font-black"
        >
          <span className="grid size-7 place-items-center rounded-lg bg-[var(--accent)] text-xs text-black">
            {spec.name.charAt(0).toUpperCase()}
          </span>
          <span className="max-w-[120px] truncate">{spec.name}</span>
        </button>

        <nav aria-label="On this page" className="scrollbar-thin ml-auto flex min-w-0 items-center gap-1 overflow-x-auto">
          {links.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className="shrink-0 rounded-full px-3 py-1.5 text-xs font-medium text-white/65 transition duration-200 hover:bg-white/10 hover:text-white"
            >
              {SECTION_META[id].label}
            </button>
          ))}
        </nav>

        {spec.category === "store" && (
          <span
            aria-label={`${cartCount} items in cart`}
            className="flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--accent)] px-2.5 py-1 text-xs font-bold tabular-nums text-black"
          >
            <Icon name="cart" size={13} />
            {cartCount}
          </span>
        )}
      </div>
    </header>
  );
}

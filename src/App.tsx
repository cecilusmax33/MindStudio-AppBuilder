import type { CSSProperties } from "react";
import BuildPanel from "./components/BuildPanel";
import CrossPromoFooter from "./components/CrossPromoFooter";
import Header from "./components/Header";
import { Icon, type IconName } from "./components/Icons";
import Preview from "./components/Preview";
import ProjectsPanel from "./components/ProjectsPanel";
import TemplatesPanel from "./components/TemplatesPanel";
import { AppProvider, useApp } from "./store";
import { ACCENTS, type Tab } from "./types";
import { cn } from "./utils/cn";

const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: "build", label: "Build", icon: "pen" },
  { id: "preview", label: "Preview", icon: "phone" },
  { id: "templates", label: "Templates", icon: "template" },
  { id: "projects", label: "Projects", icon: "folder" },
];

function Workspace() {
  const { active, tab, setTab, toast } = useApp();
  const panelTab: Tab = tab === "preview" ? "build" : tab;
  const style = { "--accent": ACCENTS[active.accent].hex } as CSSProperties;

  return (
    <div style={style} className="app-bg relative flex h-dvh flex-col overflow-hidden bg-[#05070a] text-white">
      <Header />

      <div className="relative z-10 flex min-h-0 flex-1">
        <aside
          aria-label="Builder"
          className={cn(
            "scrollbar-thin min-h-0 w-full flex-col overflow-y-auto bg-black/35 backdrop-blur-sm lg:flex lg:w-[380px] lg:shrink-0 lg:border-r lg:border-white/10",
            tab === "preview" ? "hidden" : "flex",
          )}
        >
          <nav
            aria-label="Workspace"
            className="sticky top-0 z-10 hidden grid-cols-3 gap-1 border-b border-white/10 bg-[#07090c]/90 p-2 backdrop-blur lg:grid"
          >
            {TABS.filter((t) => t.id !== "preview").map((t) => (
              <button
                key={t.id}
                type="button"
                aria-current={panelTab === t.id ? "page" : undefined}
                onClick={() => setTab(t.id)}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition duration-200",
                  panelTab === t.id ? "bg-white text-black" : "text-white/60 hover:bg-white/10 hover:text-white",
                )}
              >
                <Icon name={t.icon} size={14} />
                {t.label}
              </button>
            ))}
          </nav>

          <div className="min-h-0 flex-1">
            {panelTab === "build" && <BuildPanel />}
            {panelTab === "templates" && <TemplatesPanel />}
            {panelTab === "projects" && <ProjectsPanel />}
          </div>
        </aside>

        <section
          aria-label="Live preview"
          className={cn(
            "min-h-0 min-w-0 flex-1 flex-col bg-[#030405]/60",
            tab === "preview" ? "flex" : "hidden lg:flex",
          )}
        >
          <Preview />
        </section>
      </div>

      <CrossPromoFooter />

      <nav
        aria-label="Primary"
        className="relative z-20 grid shrink-0 grid-cols-4 border-t border-white/10 bg-[#07090c]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
      >
        {TABS.map((t) => {
          const selected = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              aria-current={selected ? "page" : undefined}
              onClick={() => setTab(t.id)}
              className={cn(
                "flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold transition duration-200",
                selected ? "text-[var(--accent)]" : "text-white/50 hover:text-white",
              )}
            >
              <Icon name={t.icon} size={20} />
              {t.label}
            </button>
          );
        })}
      </nav>

      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="toast-in pointer-events-none fixed bottom-24 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-[#11151b]/95 px-4 py-2 text-xs font-semibold text-white shadow-2xl backdrop-blur lg:bottom-6"
        >
          <span className="size-1.5 rounded-full bg-[var(--accent)]" />
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Workspace />
    </AppProvider>
  );
}

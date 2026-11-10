import { useMemo, useState } from "react";
import { useApp } from "../store";
import { ACCENTS, CATEGORY_META } from "../types";
import { cn } from "../utils/cn";
import IconButton from "./IconButton";
import { Icon } from "./Icons";

export default function ProjectsPanel() {
  const { projects, active, selectProject, duplicateProject, deleteProject } = useApp();
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter((p) =>
      `${p.name} ${p.prompt} ${CATEGORY_META[p.category].label}`.toLowerCase().includes(q),
    );
  }, [projects, query]);

  return (
    <div className="flex flex-col gap-5 p-4 md:p-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight">Your projects</h2>
          <p className="mt-1 text-sm text-white/55">Saved in this browser. Open one to keep editing.</p>
        </div>
        <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-bold tabular-nums">{projects.length}</span>
      </div>

      <label className="flex h-10 items-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-3 transition focus-within:border-[var(--accent)]">
        <Icon name="search" size={15} className="text-white/45" />
        <span className="sr-only">Search projects</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search projects"
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-white/40"
        />
      </label>

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-white/15 p-6 text-center text-sm text-white/50">
          No projects match “{query}”.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {visible.map((p) => {
            const isActive = p.id === active.id;
            const hex = ACCENTS[p.accent].hex;
            return (
              <li
                key={p.id}
                style={isActive ? { borderColor: hex } : undefined}
                className={cn(
                  "rounded-2xl border p-4 transition duration-300 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.05]",
                  isActive ? "bg-white/[0.05]" : "border-white/10 bg-white/[0.02]",
                )}
              >
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 size-2.5 shrink-0 rounded-full"
                    style={{ background: hex, boxShadow: `0 0 10px ${hex}` }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate text-sm font-bold">{p.name}</h3>
                      {isActive && (
                        <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-black">Current</span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-white/50">
                      {CATEGORY_META[p.category].label} · {p.sections.length} sections ·{" "}
                      {new Date(p.updatedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                    </p>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/60">{p.prompt}</p>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-end gap-1 border-t border-white/8 pt-3">
                  <IconButton label={`Duplicate ${p.name}`} icon="copy" onClick={() => duplicateProject(p.id)} />
                  <IconButton label={`Delete ${p.name}`} icon="trash" tone="danger" onClick={() => deleteProject(p.id)} />
                  <button
                    type="button"
                    onClick={() => selectProject(p.id)}
                    className="ml-1 h-8 rounded-lg bg-white/10 px-3 text-xs font-bold transition duration-200 hover:bg-white hover:text-black active:scale-95"
                  >
                    Open
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

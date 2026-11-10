import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { createMessage, generateSpec, insertSection, newId, parseCommand, templateSpec } from "./lib/generate";
import { loadProjects, saveProjects } from "./lib/storage";
import { CATEGORY_META, SECTION_META, type AppSpec, type Category, type Device, type SectionId, type Tab } from "./types";

const SEED_PROMPT = "Coffee shop ordering app named Brew Co with an online menu";

interface Toast {
  id: number;
  message: string;
}

interface ProjectState {
  projects: AppSpec[];
  activeId: string;
}

export interface AppContextValue {
  projects: AppSpec[];
  active: AppSpec;
  tab: Tab;
  setTab: (tab: Tab) => void;
  device: Device;
  setDevice: (device: Device) => void;
  toast: Toast | null;
  notify: (message: string) => void;
  selectProject: (id: string) => void;
  submitPrompt: (text: string) => void;
  createFromTemplate: (category: Category) => void;
  updateActive: (patch: Partial<AppSpec>) => void;
  toggleSection: (id: SectionId) => void;
  moveSection: (id: SectionId, direction: -1 | 1) => void;
  duplicateProject: (id: string) => void;
  deleteProject: (id: string) => void;
  exportActive: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function initialState(): ProjectState {
  const loaded = loadProjects();
  if (loaded) return loaded;
  const seed = generateSpec(SEED_PROMPT);
  return { projects: [seed], activeId: seed.id };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProjectState>(initialState);
  const [tab, setTab] = useState<Tab>("build");
  const [device, setDevice] = useState<Device>("phone");
  const [toast, setToast] = useState<Toast | null>(null);

  const { projects, activeId } = state;
  const active = projects.find((p) => p.id === activeId) ?? projects[0];

  useEffect(() => {
    saveProjects(projects, activeId);
  }, [projects, activeId]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((message: string) => setToast({ id: Date.now(), message }), []);

  const updateActive = useCallback((patch: Partial<AppSpec>) => {
    setState((s) => ({
      ...s,
      projects: s.projects.map((p) => (p.id === s.activeId ? { ...p, ...patch, updatedAt: Date.now() } : p)),
    }));
  }, []);

  const selectProject = useCallback((id: string) => {
    setState((s) => ({ ...s, activeId: id }));
    setTab("build");
  }, []);

  const submitPrompt = useCallback(
    (text: string) => {
      const clean = text.trim();
      if (!clean) return;

      const command = parseCommand(clean, active);
      if (command) {
        updateActive({
          ...command.patch,
          messages: [...active.messages, createMessage("user", clean), createMessage("assistant", command.reply)],
        });
        notify("Changes applied");
        return;
      }

      const spec = generateSpec(clean);
      setState((s) => ({ projects: [spec, ...s.projects], activeId: spec.id }));
      setTab("build");
      notify(`Created ${spec.name}`);
    },
    [active, updateActive, notify],
  );

  const createFromTemplate = useCallback(
    (category: Category) => {
      const spec = templateSpec(category);
      setState((s) => ({ projects: [spec, ...s.projects], activeId: spec.id }));
      setTab("build");
      notify(`${CATEGORY_META[category].label} ready to edit`);
    },
    [notify],
  );

  const toggleSection = useCallback(
    (id: SectionId) => {
      if (id === "hero") return;
      const present = active.sections.includes(id);
      const sections = present
        ? active.sections.filter((section) => section !== id)
        : insertSection(active.sections, id);
      updateActive({ sections });
      notify(`${SECTION_META[id].label} ${present ? "removed" : "added"}`);
    },
    [active, updateActive, notify],
  );

  const moveSection = useCallback(
    (id: SectionId, direction: -1 | 1) => {
      if (id === "hero") return;
      const list = [...active.sections];
      const from = list.indexOf(id);
      const to = from + direction;
      if (from < 0 || to < 0 || to >= list.length || list[to] === "hero") return;
      [list[from], list[to]] = [list[to], list[from]];
      updateActive({ sections: list });
    },
    [active, updateActive],
  );

  const duplicateProject = useCallback(
    (id: string) => {
      const source = projects.find((p) => p.id === id);
      if (!source) return;
      const now = Date.now();
      const copy: AppSpec = {
        ...source,
        id: newId(),
        name: `${source.name} copy`,
        messages: [...source.messages],
        createdAt: now,
        updatedAt: now,
      };
      setState((s) => ({ projects: [copy, ...s.projects], activeId: copy.id }));
      setTab("build");
      notify(`Duplicated ${source.name}`);
    },
    [projects, notify],
  );

  const deleteProject = useCallback(
    (id: string) => {
      setState((s) => {
        const remaining = s.projects.filter((p) => p.id !== id);
        if (remaining.length === 0) {
          const fresh = templateSpec("landing");
          return { projects: [fresh], activeId: fresh.id };
        }
        const keepActive = remaining.some((p) => p.id === s.activeId);
        return { projects: remaining, activeId: keepActive ? s.activeId : remaining[0].id };
      });
      notify("Project deleted");
    },
    [notify],
  );

  const exportActive = useCallback(() => {
    const slug = active.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "app";
    const blob = new Blob([JSON.stringify(active, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${slug}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    notify("Exported JSON");
  }, [active, notify]);

  const value = useMemo<AppContextValue>(
    () => ({
      projects,
      active,
      tab,
      setTab,
      device,
      setDevice,
      toast,
      notify,
      selectProject,
      submitPrompt,
      createFromTemplate,
      updateActive,
      toggleSection,
      moveSection,
      duplicateProject,
      deleteProject,
      exportActive,
    }),
    [
      projects,
      active,
      tab,
      device,
      toast,
      notify,
      selectProject,
      submitPrompt,
      createFromTemplate,
      updateActive,
      toggleSection,
      moveSection,
      duplicateProject,
      deleteProject,
      exportActive,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

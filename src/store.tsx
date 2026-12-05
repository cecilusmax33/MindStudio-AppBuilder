import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { LICENSE_KEY_STORAGE } from "./components/LicenseBar";
import { createMessage, generateSpec, insertSection, newId, parseCommand, templateSpec } from "./lib/generate";
import { loadProjects, saveProjects } from "./lib/storage";
import {
  CATEGORY_META,
  SECTION_META,
  type AccentId,
  type AppSpec,
  type Category,
  type Device,
  type SectionId,
  type Tab,
} from "./types";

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
  generating: boolean;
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
  const [generating, setGenerating] = useState(false);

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
      if (!clean || generating) return;

      // Short edit commands ("add pricing", "make it violet") stay free and
      // instant — only creating a new app can spend a credit.
      const command = parseCommand(clean, active);
      if (command) {
        updateActive({
          ...command.patch,
          messages: [...active.messages, createMessage("user", clean), createMessage("assistant", command.reply)],
        });
        notify("Changes applied");
        return;
      }

      const freePreview = (note: string) => {
        const spec = generateSpec(clean);
        spec.messages = [...spec.messages, createMessage("assistant", note)];
        setState((s) => ({ projects: [spec, ...s.projects], activeId: spec.id }));
        setTab("build");
        return spec;
      };

      let licenseKey = "";
      try {
        licenseKey = localStorage.getItem(LICENSE_KEY_STORAGE)?.trim() ?? "";
      } catch {
        licenseKey = "";
      }

      if (!licenseKey) {
        const spec = freePreview(
          "This is the free simulated preview. Add an AI credit key above (packs at /buy) and I'll generate the real thing with AI — 1 credit per generation.",
        );
        notify(`Created ${spec.name} (free preview)`);
        return;
      }

      setGenerating(true);
      void (async () => {
        try {
          const res = await fetch("/api/generate", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-license-key": licenseKey,
            },
            body: JSON.stringify({ prompt: clean }),
          });
          const data = await res.json().catch(() => ({}));

          if (typeof data.creditsRemaining === "number") {
            window.dispatchEvent(
              new CustomEvent("mindstudio:credits", {
                detail: { balance: data.creditsRemaining },
              }),
            );
          }

          if (res.ok && data.success && data.spec) {
            const now = Date.now();
            const spec: AppSpec = {
              id: newId(),
              name: data.spec.name,
              headline: data.spec.headline,
              subheadline: data.spec.subheadline,
              prompt: clean,
              category: data.spec.category as Category,
              accent: data.spec.accent as AccentId,
              sections: data.spec.sections as SectionId[],
              messages: [
                createMessage("user", clean),
                createMessage(
                  "assistant",
                  data.spec.summary ||
                    `Done. I built ${data.spec.name} with AI. Try “add pricing”, “remove stats” or “make it violet”.`,
                ),
              ],
              createdAt: now,
              updatedAt: now,
            };
            setState((s) => ({ projects: [spec, ...s.projects], activeId: spec.id }));
            setTab("build");
            notify(`Created ${spec.name} with AI`);
            return;
          }

          if (res.status === 402) {
            freePreview(
              "Your credit key has no balance (or wasn't recognized), so this is the free simulated preview. Top up at /buy for real AI generation.",
            );
            notify("Credits required — free preview created");
            return;
          }

          freePreview(
            data.message ||
              "AI generation failed and your credit was refunded, so this is the free simulated preview instead.",
          );
          notify("AI unavailable — credit refunded, free preview created");
        } catch {
          freePreview(
            "I couldn't reach the AI service, so this is the free simulated preview instead. No credit was spent.",
          );
          notify("AI unreachable — free preview created");
        } finally {
          setGenerating(false);
        }
      })();
    },
    [active, updateActive, notify, generating],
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
      generating,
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
      generating,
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

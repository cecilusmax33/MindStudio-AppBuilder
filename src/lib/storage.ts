import type { AppSpec } from "../types";

const KEY = "mindstudio.builder.v1";

export interface StoredProjects {
  projects: AppSpec[];
  activeId: string;
}

export function loadProjects(): StoredProjects | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { projects?: unknown; activeId?: unknown };
    if (!Array.isArray(parsed.projects) || parsed.projects.length === 0) return null;
    const projects = parsed.projects as AppSpec[];
    const activeId =
      typeof parsed.activeId === "string" && projects.some((p) => p.id === parsed.activeId)
        ? parsed.activeId
        : projects[0].id;
    return { projects, activeId };
  } catch {
    return null;
  }
}

export function saveProjects(projects: AppSpec[], activeId: string): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ projects, activeId }));
  } catch {
    /* storage may be full or disabled; the app keeps working in memory */
  }
}

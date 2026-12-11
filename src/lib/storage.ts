import type { Task } from "@/types/task";

const STORAGE_KEY = "taskflow.tasks.v1";
const EMPTY_TASKS: Task[] = [];

let cachedRaw: string | null = null;
let cachedTasks: Task[] = EMPTY_TASKS;
const listeners = new Set<() => void>();

function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createTask(title: string, description = ""): Task {
  const now = Date.now();
  return {
    id: generateId(),
    title: title.trim(),
    description: description.trim(),
    completed: false,
    createdAt: now,
    updatedAt: now,
  };
}

function getDefaultSeedTasks(): Task[] {
  const now = Date.now();
  return [
    {
      id: "seed-1",
      title: "Review onboarding flow with the team",
      description:
        "Walk through adding, editing, and completing tasks on mobile (375px) and desktop.",
      completed: false,
      createdAt: now - 1000 * 60 * 60 * 3,
      updatedAt: now - 1000 * 60 * 60 * 3,
    },
    {
      id: "seed-2",
      title: "Test localStorage persistence across refreshes",
      description:
        "Create a new task, toggle completion, and reload the browser tab to confirm state is preserved.",
      completed: true,
      createdAt: now - 1000 * 60 * 60 * 2,
      updatedAt: now - 1000 * 60 * 45,
    },
    {
      id: "seed-3",
      title: "Collect UX feedback before backend schema design",
      description:
        "Note any missing fields (e.g., due dates, assignees, or tags) needed for v1.",
      completed: false,
      createdAt: now - 1000 * 60 * 30,
      updatedAt: now - 1000 * 60 * 30,
    },
    {
      id: "seed-4",
      title: "Verify delete confirmation dialog",
      description: "",
      completed: false,
      createdAt: now - 1000 * 60 * 10,
      updatedAt: now - 1000 * 60 * 10,
    },
  ];
}

function isValidTask(value: unknown): value is Task {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.title === "string" &&
    typeof candidate.description === "string" &&
    typeof candidate.completed === "boolean" &&
    typeof candidate.createdAt === "number" &&
    typeof candidate.updatedAt === "number"
  );
}

function emitChange(): void {
  listeners.forEach((listener) => listener());
}

export function getTasksServerSnapshot(): Task[] {
  return EMPTY_TASKS;
}

/**
 * Returns a referentially stable snapshot of tasks from localStorage.
 * On first visit (key absent), seeds sample tasks and persists them.
 */
export function getTasksSnapshot(): Task[] {
  if (typeof window === "undefined") return EMPTY_TASKS;

  try {
    let raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seeded = getDefaultSeedTasks();
      raw = JSON.stringify(seeded);
      window.localStorage.setItem(STORAGE_KEY, raw);
      cachedRaw = raw;
      cachedTasks = seeded;
      return cachedTasks;
    }

    if (raw === cachedRaw) {
      return cachedTasks;
    }

    const parsed: unknown = JSON.parse(raw);
    cachedRaw = raw;
    cachedTasks = Array.isArray(parsed) ? parsed.filter(isValidTask) : EMPTY_TASKS;
    return cachedTasks;
  } catch {
    return cachedTasks;
  }
}

export function saveTasks(tasks: Task[]): void {
  if (typeof window === "undefined") return;

  try {
    const raw = JSON.stringify(tasks);
    cachedRaw = raw;
    cachedTasks = tasks;
    window.localStorage.setItem(STORAGE_KEY, raw);
    emitChange();
  } catch {
    // Ignore storage quota or private-browsing write errors in prototype mode.
  }
}

export function subscribeToTasks(listener: () => void): () => void {
  listeners.add(listener);

  function handleStorage(e: StorageEvent) {
    if (e.key === STORAGE_KEY || e.key === null) {
      cachedRaw = null;
      listener();
    }
  }

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

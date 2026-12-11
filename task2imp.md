# TaskFlow — One-Page Implementation Plan

## 1. Files to Create / Update

| File | Purpose |
| --- | --- |
| `src/types/task.ts` | `Task` interface and `TaskFilter` union type (`"all" \| "active" \| "completed"`). |
| `src/lib/storage.ts` | `localStorage` read/write helpers, initial sample-task seeding, validation, and `useSyncExternalStore` subscription. |
| `src/components/TaskFlowApp.tsx` | Top-level client component coordinating task CRUD, active filter, hydration state, and delete modal state. |
| `src/components/TaskForm.tsx` | New-task form with required title validation and optional description field. |
| `src/components/TaskFilterBar.tsx` | `All` / `Active` / `Completed` segmented filter tabs with live counts and remaining-task summary. |
| `src/components/TaskCard.tsx` | Task row with completion toggle, inline edit mode (with `Escape` to cancel), and delete trigger. |
| `src/components/ConfirmDeleteModal.tsx` | Accessible confirmation dialog (`role="dialog"`) for deleting a task. |
| `src/app/layout.tsx` & `src/app/globals.css` | Light-mode slate/indigo theme, Geist fonts, and TaskFlow metadata. |
| `src/app/page.tsx` | App Router entry page rendering `TaskFlowApp`. |

## 2. Task Data Model

```ts
export interface Task {
  id: string;          // Unique ID via crypto.randomUUID() (with timestamp fallback)
  title: string;       // Required, trimmed task title (max 140 chars)
  description: string; // Optional, trimmed details (max 500 chars; "" if omitted)
  completed: boolean;  // Completion state
  createdAt: number;   // Epoch ms timestamp on creation
  updatedAt: number;   // Epoch ms timestamp on edit or toggle
}

export type TaskFilter = "all" | "active" | "completed";
```

## 3. React State Management

- **Persisted task list (`tasks`)**: Subscribed via React 19's `useSyncExternalStore(subscribeToTasks, getTasksSnapshot, getTasksServerSnapshot)` in `TaskFlowApp`. This avoids `setState`-in-`useEffect` lint issues, keeps SSR and initial hydration consistent (server snapshot returns `[]`), and automatically syncs changes across open browser tabs via the `storage` event.
- **Derived state (`useMemo`)**: `counts` (`all`, `active`, `completed`) and `filteredTasks` are computed from `tasks` and `filter`.
- **UI-only state (`useState`)**:
  - `TaskFlowApp`: `filter` (`"all"` by default) and `taskToDelete` (`Task | null` for the confirmation modal).
  - `TaskForm`: `title`, `description`, and inline validation `error`.
  - `TaskCard`: `isEditing`, `draftTitle`, `draftDescription`, and `error` for inline editing.

## 4. `localStorage` Read & Write Strategy

- **Storage key**: `"taskflow.tasks.v1"`.
- **Reading (`getTasksSnapshot`)**:
  - Guarded for `typeof window !== "undefined"` and wrapped in `try/catch`.
  - If the key is `null` (first visit), seeds 4 sample tasks and writes them to `localStorage`.
  - Caches the raw JSON string and parsed array reference so `useSyncExternalStore` receives a referentially stable snapshot unless the underlying JSON changes.
  - Validates each parsed item with a type guard (`isValidTask`) so malformed data cannot crash the UI.
- **Writing (`saveTasks`)**:
  - Serializes the updated `Task[]` to JSON, updates the in-memory cache, writes to `localStorage`, and notifies subscribed listeners (`emitChange()`).

## 5. Component Breakdown

- **`TaskFlowApp`** (container): Owns CRUD handlers (`handleAddTask`, `handleToggleTask`, `handleEditTask`, `handleConfirmDelete`), renders the header with a `Saved locally` indicator, and composes the form, filter bar, task list (or loading/empty state), and delete modal.
- **`TaskForm`**: Controlled inputs for title (required) and description (optional); resets fields on submit and switches away from `"completed"` filter when a new task is added.
- **`TaskFilterBar`**: Responsive segmented control (`All`, `Active`, `Completed`) with pill counts and active-task counter.
- **`TaskCard`**: Displays checkbox, title (strikethrough when completed), optional description, and `Edit` / `Delete` actions; switches in-place to an inline edit form on `Edit`.
- **`ConfirmDeleteModal`**: Traps `Escape` to cancel, focuses the `Cancel` button on open, and confirms permanent removal on `Delete`.

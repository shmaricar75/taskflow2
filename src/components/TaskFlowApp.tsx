"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import type { Task, TaskFilter } from "@/types/task";
import {
  createTask,
  getTasksServerSnapshot,
  getTasksSnapshot,
  saveTasks,
  subscribeToTasks,
} from "@/lib/storage";
import { TaskForm } from "@/components/TaskForm";
import { TaskFilterBar } from "@/components/TaskFilterBar";
import { TaskCard } from "@/components/TaskCard";
import { ConfirmDeleteModal } from "@/components/ConfirmDeleteModal";

const subscribeHydration = () => () => {};

export function TaskFlowApp() {
  const tasks = useSyncExternalStore(
    subscribeToTasks,
    getTasksSnapshot,
    getTasksServerSnapshot
  );
  const hasHydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false
  );

  const [filter, setFilter] = useState<TaskFilter>("all");
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

  const counts = useMemo(() => {
    const completed = tasks.filter((t) => t.completed).length;
    return {
      all: tasks.length,
      active: tasks.length - completed,
      completed,
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    if (filter === "active") return tasks.filter((t) => !t.completed);
    if (filter === "completed") return tasks.filter((t) => t.completed);
    return tasks;
  }, [tasks, filter]);

  function handleAddTask(title: string, description: string) {
    const newTask = createTask(title, description);
    saveTasks([newTask, ...tasks]);
    if (filter === "completed") {
      setFilter("all");
    }
  }

  function handleToggleTask(id: string) {
    saveTasks(
      tasks.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed, updatedAt: Date.now() }
          : task
      )
    );
  }

  function handleEditTask(id: string, title: string, description: string) {
    saveTasks(
      tasks.map((task) =>
        task.id === id
          ? { ...task, title, description, updatedAt: Date.now() }
          : task
      )
    );
  }

  function handleConfirmDelete() {
    if (!taskToDelete) return;
    const idToRemove = taskToDelete.id;
    saveTasks(tasks.filter((task) => task.id !== idToRemove));
    setTaskToDelete(null);
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto w-full max-w-2xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <svg
                aria-hidden="true"
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                TaskFlow
              </h1>
              <p className="text-xs text-slate-500 sm:text-sm">
                Lightweight team task-tracking prototype
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
            Saved locally
          </span>
        </header>

        <TaskForm onAddTask={handleAddTask} />

        <section aria-label="Task list" className="space-y-4">
          <TaskFilterBar
            filter={filter}
            onFilterChange={setFilter}
            counts={counts}
          />

          {!hasHydrated ? (
            <div className="space-y-3" aria-busy="true" aria-label="Loading tasks">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-20 animate-pulse rounded-2xl border border-slate-200 bg-white/70"
                />
              ))}
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-10 text-center">
              <p className="text-sm font-semibold text-slate-700">
                {tasks.length === 0
                  ? "No tasks yet"
                  : filter === "active"
                    ? "All tasks are completed!"
                    : "No completed tasks yet"}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {tasks.length === 0
                  ? "Add your first task above to get started."
                  : filter === "active"
                    ? "Switch to All or Completed to review finished work."
                    : "Check off an active task to see it here."}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggle={handleToggleTask}
                  onEdit={handleEditTask}
                  onRequestDelete={setTaskToDelete}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      <ConfirmDeleteModal
        task={taskToDelete}
        onCancel={() => setTaskToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

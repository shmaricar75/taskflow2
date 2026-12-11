"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import type { Task } from "@/types/task";

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (id: string, title: string, description: string) => void;
  onRequestDelete: (task: Task) => void;
}

export function TaskCard({
  task,
  onToggle,
  onEdit,
  onRequestDelete,
}: TaskCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.title);
  const [draftDescription, setDraftDescription] = useState(task.description);
  const [error, setError] = useState("");

  function startEditing() {
    setDraftTitle(task.title);
    setDraftDescription(task.description);
    setError("");
    setIsEditing(true);
  }

  function cancelEditing() {
    setIsEditing(false);
    setError("");
  }

  function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = draftTitle.trim();
    if (!trimmed) {
      setError("Title cannot be empty.");
      return;
    }
    onEdit(task.id, trimmed, draftDescription.trim());
    setIsEditing(false);
    setError("");
  }

  function handleKeyDown(e: KeyboardEvent<HTMLFormElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      cancelEditing();
    }
  }

  if (isEditing) {
    return (
      <form
        onSubmit={handleSave}
        onKeyDown={handleKeyDown}
        className="rounded-2xl border-2 border-indigo-500/40 bg-white p-4 shadow-sm"
        noValidate
      >
        <div className="space-y-3">
          <div>
            <label
              htmlFor={`edit-title-${task.id}`}
              className="block text-xs font-semibold uppercase tracking-wider text-indigo-600"
            >
              Edit Task
            </label>
            <input
              id={`edit-title-${task.id}`}
              type="text"
              value={draftTitle}
              onChange={(e) => {
                setDraftTitle(e.target.value);
                if (error && e.target.value.trim()) setError("");
              }}
              maxLength={140}
              autoFocus
              aria-invalid={error ? "true" : "false"}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {error && (
              <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
                {error}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor={`edit-desc-${task.id}`}
              className="block text-xs font-medium text-slate-500"
            >
              Description <span className="text-slate-400">(optional)</span>
            </label>
            <textarea
              id={`edit-desc-${task.id}`}
              value={draftDescription}
              onChange={(e) => setDraftDescription(e.target.value)}
              rows={2}
              maxLength={500}
              placeholder="Add a description..."
              className="mt-1 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={cancelEditing}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Save Changes
            </button>
          </div>
        </div>
      </form>
    );
  }

  return (
    <article
      className={`group rounded-2xl border bg-white p-4 shadow-sm transition ${
        task.completed
          ? "border-slate-200/80 bg-slate-50/60"
          : "border-slate-200 hover:border-slate-300"
      }`}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          role="checkbox"
          aria-checked={task.completed}
          aria-label={
            task.completed
              ? `Mark "${task.title}" as incomplete`
              : `Mark "${task.title}" as complete`
          }
          onClick={() => onToggle(task.id)}
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${
            task.completed
              ? "border-indigo-600 bg-indigo-600 text-white"
              : "border-slate-300 bg-white hover:border-indigo-500"
          }`}
        >
          {task.completed && (
            <svg
              aria-hidden="true"
              className="h-3.5 w-3.5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z"
                clipRule="evenodd"
              />
            </svg>
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3
              className={`break-words text-sm font-semibold leading-snug transition sm:text-[15px] ${
                task.completed ? "text-slate-400 line-through" : "text-slate-900"
              }`}
            >
              {task.title}
            </h3>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={startEditing}
                aria-label={`Edit "${task.title}"`}
                className="rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => onRequestDelete(task)}
                aria-label={`Delete "${task.title}"`}
                className="rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
              >
                Delete
              </button>
            </div>
          </div>

          {task.description && (
            <p
              className={`mt-1.5 whitespace-pre-wrap break-words text-xs leading-relaxed sm:text-sm ${
                task.completed ? "text-slate-400" : "text-slate-600"
              }`}
            >
              {task.description}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

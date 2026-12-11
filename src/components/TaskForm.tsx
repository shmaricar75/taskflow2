"use client";

import { useState, type FormEvent } from "react";

interface TaskFormProps {
  onAddTask: (title: string, description: string) => void;
}

export function TaskForm({ onAddTask }: TaskFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Please enter a task title.");
      return;
    }

    onAddTask(trimmedTitle, description.trim());
    setTitle("");
    setDescription("");
    setError("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
      noValidate
    >
      <div className="space-y-3">
        <div>
          <label
            htmlFor="new-task-title"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            New Task
          </label>
          <input
            id="new-task-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error && e.target.value.trim()) {
                setError("");
              }
            }}
            placeholder="What needs to get done?"
            maxLength={140}
            aria-invalid={error ? "true" : "false"}
            aria-describedby={error ? "new-task-title-error" : undefined}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          {error && (
            <p
              id="new-task-title-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600"
            >
              {error}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="new-task-description"
            className="block text-xs font-medium text-slate-500"
          >
            Description <span className="text-slate-400">(optional)</span>
          </label>
          <textarea
            id="new-task-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add context, links, or acceptance notes..."
            rows={2}
            maxLength={500}
            className="mt-1 w-full resize-none rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div className="flex items-center justify-end pt-1">
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 sm:w-auto"
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
            </svg>
            Add Task
          </button>
        </div>
      </div>
    </form>
  );
}

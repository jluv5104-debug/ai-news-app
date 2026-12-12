"use client";

import { useState, useTransition } from "react";
import { saveToNotionAction } from "@/app/dashboard/actions";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600";

export function SaveToNotionButton({
  articleId,
  saved: initialSaved,
}: {
  articleId: number;
  saved: boolean;
}) {
  const [saved, setSaved] = useState(initialSaved);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function save() {
    setError(null);
    startTransition(async () => {
      const result = await saveToNotionAction(articleId);
      if (result.ok) setSaved(true);
      else setError(result.message);
    });
  }

  if (saved) {
    return (
      <button
        type="button"
        disabled
        className="min-h-8 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-emerald-600 disabled:cursor-default dark:border-slate-700"
      >
        저장됨 ✓
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {error && (
        <span role="alert" className="text-xs text-red-600">
          {error}
        </span>
      )}
      <button
        type="button"
        disabled={pending}
        onClick={save}
        className={`min-h-8 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 ${focusRing}`}
      >
        {pending ? "저장 중…" : "뉴스저장"}
      </button>
    </div>
  );
}

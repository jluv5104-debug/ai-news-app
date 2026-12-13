"use client";

import { useState, useTransition } from "react";
import { deleteArticleAction } from "@/app/dashboard/actions";

export function DeleteArticleButton({ articleId }: { articleId: number }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function remove() {
    setError(null);
    startTransition(async () => {
      const result = await deleteArticleAction(articleId);
      if (!result.ok) setError(result.message);
    });
  }

  return (
    <div className="absolute right-3 top-3 flex items-center gap-2">
      {error && (
        <span role="alert" className="text-xs text-red-600">
          {error}
        </span>
      )}
      <button
        type="button"
        aria-label="뉴스 삭제"
        disabled={pending}
        onClick={remove}
        className="flex size-8 items-center justify-center rounded-lg text-lg leading-none text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-60 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        {pending ? "…" : "×"}
      </button>
    </div>
  );
}

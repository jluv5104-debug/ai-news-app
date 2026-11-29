"use client";

import { startTransition, useActionState } from "react";
import { fetchNewsAction, type FetchNewsState } from "@/app/dashboard/actions";

export function FetchNewsButton() {
  const [state, action, pending] = useActionState<FetchNewsState>(
    fetchNewsAction,
    { status: "idle" },
  );

  const failed =
    state.status === "success" && state.result.failedFeeds.length > 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-end gap-3">
        {state.status === "success" && !pending && (
          <span
            role="status"
            className="text-sm text-slate-600 dark:text-slate-300"
          >
            {state.result.added}건 추가됨
            {state.result.skipped > 0 && ` (중복 ${state.result.skipped}건 제외)`}
            {state.result.enrichFailed > 0 &&
              ` · 번역·요약 실패 ${state.result.enrichFailed}건`}
          </span>
        )}
        <button
          type="button"
          disabled={pending}
          onClick={() => startTransition(action)}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "가져오는 중…" : "뉴스 가져오기"}
        </button>
      </div>
      {(state.status === "error" || failed) && !pending && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {state.status === "error"
            ? state.message
            : `${state.result.failedFeeds.join(", ")} 피드를 가져오지 못했습니다.`}
        </div>
      )}
    </div>
  );
}

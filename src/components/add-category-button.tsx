"use client";

import { useId, useRef, useState, useTransition } from "react";
import { createCategoryAction } from "@/app/dashboard/actions";
import { HEX_COLOR, suggestSlug } from "@/lib/category-color";

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100";

export function AddCategoryButton({ defaultColor }: { defaultColor: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [color, setColor] = useState(defaultColor);
  const [error, setError] = useState<{ field?: string; message: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function reset() {
    setName("");
    setSlug("");
    setSlugTouched(false);
    setColor(defaultColor);
    setError(null);
  }

  function close() {
    dialogRef.current?.close();
  }

  function onNameChange(value: string) {
    setName(value);
    // 사용자가 슬러그를 직접 고치기 전까지만 이름에서 제안합니다.
    if (!slugTouched) setSlug(suggestSlug(value));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await createCategoryAction({ name, slug, color });
      if (result.ok) {
        close();
      } else {
        setError({ field: result.field, message: result.message });
      }
    });
  }

  const colorValid = HEX_COLOR.test(color);

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="shrink-0 rounded-full border border-dashed border-slate-300 px-3.5 py-1.5 text-sm text-slate-500 hover:border-indigo-500 hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-slate-600 dark:text-slate-400"
      >
        + 카테고리 추가
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={reset}
        onClick={(e) => {
          // 바깥(backdrop) 클릭 시 닫기
          if (e.target === dialogRef.current && !pending) close();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-slate-200 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-950/50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
      >
        <form onSubmit={onSubmit} className="space-y-4 p-5">
          <h2 id={titleId} className="text-lg font-semibold">
            카테고리 추가
          </h2>

          <label className="block text-sm font-medium">
            이름
            <input
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              maxLength={30}
              required
              autoFocus
              aria-invalid={error?.field === "name"}
              className={inputClass}
            />
          </label>

          <label className="block text-sm font-medium">
            슬러그
            <input
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
              maxLength={40}
              required
              placeholder="영어 소문자와 하이픈 (예: open-source)"
              aria-invalid={error?.field === "slug"}
              className={inputClass}
            />
          </label>

          <div className="text-sm font-medium">
            <label htmlFor={`${titleId}-hex`}>색상</label>
            <div className="mt-1 flex items-center gap-2">
              <input
                type="color"
                aria-label="색상 선택"
                value={colorValid ? color : "#e2e8f0"}
                onChange={(e) => setColor(e.target.value.toUpperCase())}
                className="h-9 w-12 shrink-0 cursor-pointer rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                id={`${titleId}-hex`}
                value={color}
                onChange={(e) => setColor(e.target.value)}
                maxLength={7}
                required
                placeholder="#BFDBFE"
                aria-invalid={error?.field === "color" || !colorValid}
                className={`${inputClass} mt-0 font-mono`}
              />
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {error.message}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={close}
              disabled={pending}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={pending || !name.trim() || !slug || !colorValid}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pending ? "저장 중…" : "저장"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}

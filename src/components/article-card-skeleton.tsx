// ArticleCard와 같은 구조·높이의 로딩 플레이스홀더입니다.
export function ArticleCardSkeleton() {
  const bar = "animate-pulse bg-slate-200 dark:bg-slate-800";

  return (
    <div
      aria-hidden="true"
      className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className={`h-5 w-14 rounded-md ${bar}`} />
      <div className={`mt-3 h-5 w-full rounded ${bar}`} />
      <div className={`mt-2 h-5 w-2/3 rounded ${bar}`} />
      <div className={`mt-3 h-4 w-full rounded ${bar}`} />
      <div className={`mt-2 h-4 w-full rounded ${bar}`} />
      <div className={`mt-2 h-4 w-4/5 rounded ${bar}`} />
      <div className={`mt-4 h-3 w-1/2 rounded ${bar}`} />
      <div className="mt-auto flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
        <div className={`h-4 w-16 rounded ${bar}`} />
        <div className={`h-8 w-24 rounded-lg ${bar}`} />
      </div>
    </div>
  );
}

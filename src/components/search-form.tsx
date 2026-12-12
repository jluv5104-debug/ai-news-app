type SearchFormProps = {
  q: string;
  categoryId: number | null;
};

// GET 폼: 검색 버튼 클릭이나 Enter로 /dashboard?q=... 로 이동합니다. 새 검색은 1페이지부터 시작합니다.
export function SearchForm({ q, categoryId }: SearchFormProps) {
  return (
    <form
      action="/dashboard"
      method="get"
      role="search"
      className="flex items-center gap-2"
    >
      {categoryId ? (
        <input type="hidden" name="category" value={categoryId} />
      ) : null}
      <input
        type="search"
        name="q"
        defaultValue={q}
        maxLength={100}
        placeholder="키워드로 뉴스 검색"
        aria-label="키워드 검색"
        className="min-h-9 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-400"
      />
      <button
        type="submit"
        className="min-h-9 shrink-0 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        검색
      </button>
    </form>
  );
}

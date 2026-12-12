import Link from "next/link";
import { dashboardHref } from "@/lib/dashboard-href";

type PaginationProps = {
  page: number;
  totalPages: number;
  categoryId: number | null;
  q: string;
};

const itemBase =
  "inline-flex min-h-8 min-w-8 items-center justify-center rounded-lg border px-3 text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600";
const itemIdle =
  "border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800";
const itemActive = "border-indigo-600 bg-indigo-600 text-white";
const itemDisabled =
  "cursor-not-allowed border-slate-200 text-slate-400 opacity-60 dark:border-slate-800 dark:text-slate-500";


// 첫·마지막 페이지와 현재 페이지 앞뒤 2페이지만 보여주고, 이어지지 않는 구간은 … 로 줄입니다.
// (예: 1 … 48 49 [50] 51 52 … 100)
function pageList(page: number, totalPages: number): (number | "gap")[] {
  const wanted = new Set(
    [1, totalPages, page - 2, page - 1, page, page + 1, page + 2].filter(
      (p) => p >= 1 && p <= totalPages,
    ),
  );
  const sorted = [...wanted].sort((a, b) => a - b);
  const result: (number | "gap")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push("gap");
    result.push(p);
  });
  return result;
}

export function Pagination({
  page,
  totalPages,
  categoryId,
  q,
}: PaginationProps) {
  if (totalPages <= 1) return null;
  const hrefFor = (target: number) =>
    dashboardHref({ categoryId, q, page: target });

  return (
    <nav
      aria-label="페이지"
      className="flex flex-wrap items-center justify-center gap-2"
    >
      <NavButton
        label="처음"
        href={hrefFor(1)}
        disabled={page === 1}
      />
      <NavButton
        label="이전"
        href={hrefFor(page - 1)}
        disabled={page === 1}
      />
      {pageList(page, totalPages).map((item, i) =>
        item === "gap" ? (
          <span
            key={`gap-${i}`}
            aria-hidden="true"
            className="px-1 text-sm text-slate-500 dark:text-slate-400"
          >
            …
          </span>
        ) : (
          <Link
            key={item}
            href={hrefFor(item)}
            aria-current={item === page ? "page" : undefined}
            aria-label={`${item}페이지`}
            className={`${itemBase} ${item === page ? itemActive : itemIdle}`}
          >
            {item}
          </Link>
        ),
      )}
      <NavButton
        label="다음"
        href={hrefFor(page + 1)}
        disabled={page === totalPages}
      />
      <NavButton
        label="끝"
        href={hrefFor(totalPages)}
        disabled={page === totalPages}
      />
    </nav>
  );
}

// 처음/이전/다음/끝 버튼. 이동할 수 없으면 링크 대신 비활성 표시만 합니다.
function NavButton({
  label,
  href,
  disabled,
}: {
  label: string;
  href: string;
  disabled: boolean;
}) {
  if (disabled) {
    return (
      <span aria-disabled="true" className={`${itemBase} ${itemDisabled}`}>
        {label}
      </span>
    );
  }
  return (
    <Link
      href={href}
      className={`${itemBase} ${itemIdle}`}
    >
      {label}
    </Link>
  );
}

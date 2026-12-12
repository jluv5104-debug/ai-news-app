import Link from "next/link";
import { PASTEL_PALETTE, categoryStyle } from "@/lib/category-color";
import { dashboardHref } from "@/lib/dashboard-href";
import { AddCategoryButton } from "./add-category-button";

type CategoryBarProps = {
  categories: { id: number; name: string; color: string }[];
  selectedId: number | null;
  q: string;
};

const chipBase =
  "shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600";
const chipIdle =
  "border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800";
const chipActive = "border-indigo-600 bg-indigo-600 text-white";
// 카테고리 칩: 기본은 연한 배경 + 진한 글자, 선택되면 같은 계열 색으로 꽉 채우고 흰 글자
const categoryIdle =
  "border-transparent bg-(--cat-bg) text-(--cat-fg) hover:brightness-95 dark:bg-(--cat-dark-bg) dark:text-(--cat-dark-fg)";
const categoryActive =
  "border-(--cat-solid) bg-(--cat-solid) text-white dark:border-(--cat-solid) dark:bg-(--cat-solid) dark:text-white";

export function CategoryBar({ categories, selectedId, q }: CategoryBarProps) {
  // 새 카테고리 기본 색: 아직 쓰지 않은 팔레트 색
  const used = new Set(categories.map((c) => c.color.toUpperCase()));
  const defaultColor =
    PASTEL_PALETTE.find((c) => !used.has(c)) ??
    PASTEL_PALETTE[categories.length % PASTEL_PALETTE.length];

  return (
    <nav
      aria-label="카테고리"
      className="flex items-center gap-2 overflow-x-auto pb-1"
    >
      <Link
        href={dashboardHref({ q })}
        aria-current={selectedId === null ? "true" : undefined}
        className={`${chipBase} ${selectedId === null ? chipActive : chipIdle}`}
      >
        전체
      </Link>
      {categories.map((category) => (
        <Link
          key={category.id}
          href={dashboardHref({ categoryId: category.id, q })}
          aria-current={selectedId === category.id ? "true" : undefined}
          style={categoryStyle(category.color)}
          className={`${chipBase} ${selectedId === category.id ? categoryActive : categoryIdle}`}
        >
          {category.name}
        </Link>
      ))}
      <AddCategoryButton defaultColor={defaultColor} />
    </nav>
  );
}

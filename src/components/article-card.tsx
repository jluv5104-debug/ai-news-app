import { DeleteArticleButton } from "@/components/delete-article-button";
import { SaveToNotionButton } from "@/components/save-to-notion-button";
import { categoryStyle } from "@/lib/category-color";

type ArticleCardProps = {
  id: number;
  saved: boolean;
  title: string;
  summaryKo: string | null;
  sourceName: string;
  author: string | null;
  url: string;
  categoryName: string | null;
  categoryColor: string | null;
  date: Date;
};

const dateFormatter = new Intl.DateTimeFormat("ko-KR", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "Asia/Seoul",
});

export function ArticleCard({
  id,
  saved,
  title,
  summaryKo,
  sourceName,
  author,
  url,
  categoryName,
  categoryColor,
  date,
}: ArticleCardProps) {
  const badgeStyle = categoryColor
    ? "bg-(--cat-bg) text-(--cat-fg) dark:bg-(--cat-dark-bg) dark:text-(--cat-dark-fg)"
    : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300";

  return (
    <article className="relative flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <DeleteArticleButton articleId={id} />
      <span
        style={categoryColor ? categoryStyle(categoryColor) : undefined}
        className={`inline-flex w-fit rounded-md px-2 py-0.5 text-xs font-medium ${badgeStyle}`}
      >
        {categoryName ?? "미분류"}
      </span>
      <h2 className="mt-3 line-clamp-2 text-lg font-semibold leading-snug text-slate-900 dark:text-slate-100">
        {title}
      </h2>
      {summaryKo && (
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {summaryKo}
        </p>
      )}
      <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
        {[sourceName, author, dateFormatter.format(date)]
          .filter(Boolean)
          .join(" · ")}
      </p>
      <div className="mt-auto flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-indigo-600 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          원문 보기 ↗
        </a>
        <SaveToNotionButton articleId={id} saved={saved} />
      </div>
    </article>
  );
}

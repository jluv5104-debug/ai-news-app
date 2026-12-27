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
    <article className="group relative flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 ease-out hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-900/5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 dark:hover:shadow-black/30">
      <DeleteArticleButton articleId={id} />
      <span
        style={categoryColor ? categoryStyle(categoryColor) : undefined}
        className={`inline-flex w-fit rounded-md px-2 py-0.5 text-xs font-semibold tracking-wide ${badgeStyle}`}
      >
        {categoryName ?? "미분류"}
      </span>
      <h2 className="mt-4 line-clamp-2 text-lg font-bold leading-snug tracking-tight text-slate-900 transition-colors group-hover:text-indigo-700 dark:text-slate-50 dark:group-hover:text-indigo-300">
        {title}
      </h2>
      {summaryKo && (
        <p className="mt-3 line-clamp-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
          {summaryKo}
        </p>
      )}
      <p className="my-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          {sourceName}
        </span>
        {author && (
          <>
            <span aria-hidden="true">·</span>
            <span>{author}</span>
          </>
        )}
        <span aria-hidden="true">·</span>
        <time dateTime={date.toISOString()}>{dateFormatter.format(date)}</time>
      </p>
      <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="group/link inline-flex min-h-8 items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300"
        >
          원문 보기
          <span
            aria-hidden="true"
            className="transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
          >
            ↗
          </span>
        </a>
        <SaveToNotionButton articleId={id} saved={saved} />
      </div>
    </article>
  );
}

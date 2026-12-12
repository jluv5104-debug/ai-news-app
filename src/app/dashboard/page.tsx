import { auth } from "@clerk/nextjs/server";
import { asc, count, desc, eq, sql } from "drizzle-orm";
import { Suspense } from "react";
import { ArticleCard } from "@/components/article-card";
import { CategoryBar } from "@/components/category-bar";
import { FetchNewsButton } from "@/components/fetch-news-button";
import { Pagination } from "@/components/pagination";
import { SignInGate } from "@/components/sign-in-gate";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";

type SearchParams = Promise<{
  category?: string | string[];
  page?: string | string[];
}>;

const PAGE_SIZE = 9;

function toPositiveInt(value: string | string[] | undefined): number | null {
  const parsed = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export default function DashboardPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  // 제목·버튼 등 정적 셸은 즉시 보내고, 인증·DB 조회는 Suspense 안에서 스트리밍합니다.
  return (
    <main className="flex-1 bg-slate-50 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            AI 뉴스 대시보드
          </h1>
          <FetchNewsButton />
        </div>
        <Suspense fallback={<DashboardSkeleton />}>
          <DashboardContent searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function DashboardContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { userId } = await auth();
  if (!userId) return <SignInGate />;

  const { category, page: pageParam } = await searchParams;
  const selectedId = toPositiveInt(category);
  const categoryFilter = selectedId
    ? eq(articles.categoryId, selectedId)
    : undefined;

  const [categoryRows, [{ total }]] = await Promise.all([
    db
      .select({
        id: categories.id,
        name: categories.name,
        color: categories.color,
      })
      .from(categories)
      .orderBy(asc(categories.id)),
    db
      .select({ total: count() })
      .from(articles)
      .where(categoryFilter),
  ]);

  // 범위를 벗어난 페이지 번호는 마지막 페이지로 맞춥니다.
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(toPositiveInt(pageParam) ?? 1, totalPages);

  // 발행일 기준 최신순. 발행일이 없으면 수집 시각으로 대신합니다.
  const rows = await db
      .select({
        id: articles.id,
        titleOriginal: articles.titleOriginal,
        titleKo: articles.titleKo,
        summaryKo: articles.summaryKo,
        sourceName: articles.sourceName,
        author: articles.author,
        url: articles.url,
        publishedAt: articles.publishedAt,
        fetchedAt: articles.fetchedAt,
        notionPageId: articles.notionPageId,
        categoryName: categories.name,
        categoryColor: categories.color,
      })
      .from(articles)
      .leftJoin(categories, eq(articles.categoryId, categories.id))
      .where(categoryFilter)
      .orderBy(
        desc(sql`coalesce(${articles.publishedAt}, ${articles.fetchedAt})`),
        desc(articles.id),
      )
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE);

  return (
    <>
      <CategoryBar categories={categoryRows} selectedId={selectedId} />
      {rows.length === 0 ? (
        <p className="py-20 text-center text-sm text-slate-500 dark:text-slate-400">
          표시할 뉴스가 없습니다.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((row) => (
            <ArticleCard
              key={row.id}
              id={row.id}
              saved={row.notionPageId !== null}
              title={row.titleKo ?? row.titleOriginal}
              summaryKo={row.summaryKo}
              sourceName={row.sourceName}
              author={row.author}
              url={row.url}
              categoryName={row.categoryName}
              categoryColor={row.categoryColor}
              date={row.publishedAt ?? row.fetchedAt}
            />
          ))}
        </div>
      )}
      <Pagination
        page={page}
        totalPages={totalPages}
        categoryId={selectedId}
      />
    </>
  );
}

function DashboardSkeleton() {
  return (
    <div aria-busy="true" className="space-y-6">
      <div className="h-9 w-72 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={i}
            className="h-56 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800"
          />
        ))}
      </div>
    </div>
  );
}

import { auth } from "@clerk/nextjs/server";
import { and, asc, count, desc, eq, ilike, or, sql } from "drizzle-orm";
import { Suspense } from "react";
import { ArticleCard } from "@/components/article-card";
import { CategoryBar } from "@/components/category-bar";
import { FetchNewsButton } from "@/components/fetch-news-button";
import { Pagination } from "@/components/pagination";
import { SearchForm } from "@/components/search-form";
import { SignInGate } from "@/components/sign-in-gate";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";

type SearchParams = Promise<{
  category?: string | string[];
  page?: string | string[];
  q?: string | string[];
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
          <div className="flex min-w-0 items-center gap-3">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              AI 뉴스 대시보드
            </h1>
            <Suspense fallback={null}>
              <NewsCountBadge />
            </Suspense>
          </div>
          <FetchNewsButton />
        </div>
        <Suspense fallback={<DashboardSkeleton />}>
          <DashboardContent searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

// 필터와 무관한 전체 수집 뉴스 개수. 로그인 전에는 표시하지 않습니다.
async function NewsCountBadge() {
  const { userId } = await auth();
  if (!userId) return null;

  const [{ allCount }] = await db.select({ allCount: count() }).from(articles);

  return (
    <span className="inline-flex shrink-0 items-center rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200">
      총&nbsp;
      <span className="font-bold">{allCount.toLocaleString("ko-KR")}</span>
      개의 뉴스
    </span>
  );
}

async function DashboardContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { userId } = await auth();
  if (!userId) return <SignInGate />;

  const { category, page: pageParam, q: qParam } = await searchParams;
  const selectedId = toPositiveInt(category);
  const q =
    (Array.isArray(qParam) ? qParam[0] : qParam)?.trim().slice(0, 100) ?? "";
  // LIKE 와일드카드(% _ \)는 문자 그대로 검색하도록 이스케이프합니다.
  const pattern = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
  const keywordFilter = q
    ? or(
        ilike(articles.titleKo, pattern),
        ilike(articles.titleOriginal, pattern),
        ilike(articles.summaryKo, pattern),
      )
    : undefined;
  const categoryFilter = selectedId
    ? eq(articles.categoryId, selectedId)
    : undefined;
  const filter = and(categoryFilter, keywordFilter);

  const [categoryRows, [{ total }]] = await Promise.all([
    db
      .select({
        id: categories.id,
        name: categories.name,
        color: categories.color,
      })
      .from(categories)
      .orderBy(asc(categories.id)),
    db.select({ total: count() }).from(articles).where(filter),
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
    .where(filter)
    .orderBy(
      desc(sql`coalesce(${articles.publishedAt}, ${articles.fetchedAt})`),
      desc(articles.id),
    )
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <div className="min-w-0 sm:flex-1">
          <CategoryBar
            categories={categoryRows}
            selectedId={selectedId}
            q={q}
          />
        </div>
        <div className="sm:w-72 sm:shrink-0">
          <SearchForm q={q} categoryId={selectedId} />
        </div>
      </div>
      {rows.length === 0 ? (
        <p className="py-20 text-center text-sm text-slate-500 dark:text-slate-400">
          {q
            ? `'${q}'에 대한 검색 결과가 없습니다.`
            : "표시할 뉴스가 없습니다."}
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
        q={q}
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

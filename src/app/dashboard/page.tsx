import { auth } from "@clerk/nextjs/server";
import { asc, desc, eq, sql } from "drizzle-orm";
import { Suspense } from "react";
import { ArticleCard } from "@/components/article-card";
import { CategoryBar } from "@/components/category-bar";
import { SignInGate } from "@/components/sign-in-gate";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";

type SearchParams = Promise<{ category?: string | string[] }>;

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
          {/* 아직 동작은 없고 모양만 있습니다. */}
          <button
            type="button"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            뉴스 가져오기
          </button>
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

  const { category } = await searchParams;
  const parsed = Number(Array.isArray(category) ? category[0] : category);
  const selectedId = Number.isInteger(parsed) && parsed > 0 ? parsed : null;

  const [categoryRows, rows] = await Promise.all([
    db
      .select({ id: categories.id, name: categories.name })
      .from(categories)
      .orderBy(asc(categories.id)),
    // 발행일 기준 최신순. 발행일이 없으면 수집 시각으로 대신합니다.
    db
      .select({
        id: articles.id,
        titleKo: articles.titleKo,
        summaryKo: articles.summaryKo,
        sourceName: articles.sourceName,
        author: articles.author,
        url: articles.url,
        publishedAt: articles.publishedAt,
        fetchedAt: articles.fetchedAt,
        categoryName: categories.name,
      })
      .from(articles)
      .leftJoin(categories, eq(articles.categoryId, categories.id))
      .where(selectedId ? eq(articles.categoryId, selectedId) : undefined)
      .orderBy(
        desc(sql`coalesce(${articles.publishedAt}, ${articles.fetchedAt})`),
      )
      .limit(60),
  ]);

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
              titleKo={row.titleKo}
              summaryKo={row.summaryKo}
              sourceName={row.sourceName}
              author={row.author}
              url={row.url}
              categoryName={row.categoryName}
              date={row.publishedAt ?? row.fetchedAt}
            />
          ))}
        </div>
      )}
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

import { db } from "@/db";
import { desc, isNull } from "drizzle-orm";
import { articles, categories } from "@/db/schema";
import { enrichArticles } from "@/lib/ai/enrich";
import { FEEDS, MAX_PER_FEED, WINDOW_HOURS } from "./feeds";
import { fetchFeed, type FeedItem } from "./parse";

const MAX_ENRICH_PER_RUN = 30;

export type IngestResult = {
  added: number;
  skipped: number;
  enriched: number;
  enrichFailed: number;
  failedFeeds: string[];
};

export async function ingestFeeds(): Promise<IngestResult> {
  const cutoff = Date.now() - WINDOW_HOURS * 60 * 60 * 1000;

  // 한 피드가 실패해도 나머지는 계속 처리합니다.
  const settled = await Promise.allSettled(FEEDS.map(fetchFeed));

  const failedFeeds: string[] = [];
  const items: FeedItem[] = [];

  settled.forEach((result, i) => {
    if (result.status === "rejected") {
      failedFeeds.push(FEEDS[i].sourceName);
      return;
    }
    const recent = result.value
      .filter((item) => item.publishedAt.getTime() >= cutoff)
      .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime())
      .slice(0, MAX_PER_FEED);
    items.push(...recent);
  });

  // 이번 수집 안에서 URL이 겹치는 항목은 하나만 남깁니다.
  const unique = [...new Map(items.map((item) => [item.url, item])).values()];

  // DB에 같은 URL이 이미 있으면 건너뜁니다(url unique 제약).
  const inserted =
    unique.length === 0
      ? []
      : await db
          .insert(articles)
          .values(unique)
          .onConflictDoNothing({ target: articles.url })
          .returning({ id: articles.id });

  // 번역이 안 된 기사(방금 추가된 것 + 이전에 처리되지 않았거나 실패한 것)를 모두 처리합니다.
  // 수집 단계에서는 원문 요약이 summaryKo에 임시로 담겨 있으므로 그 값을 입력으로 씁니다.
  const pending = await db
    .select({
      id: articles.id,
      titleOriginal: articles.titleOriginal,
      summaryOriginal: articles.summaryKo,
    })
    .from(articles)
    .where(isNull(articles.titleKo))
    .orderBy(desc(articles.fetchedAt))
    .limit(MAX_ENRICH_PER_RUN);
  const targets = pending.map((p) => ({ ...p, summaryOriginal: p.summaryOriginal ?? "" }));

  let enriched = 0;
  let enrichFailed = 0;
  if (targets.length > 0) {
    try {
      const categoryRows = await db
        .select({
          id: categories.id,
          name: categories.name,
          description: categories.description,
        })
        .from(categories);
      ({ enriched, failed: enrichFailed } = await enrichArticles(targets, categoryRows));
    } catch (err) {
      // 수집 자체는 성공으로 두고, 처리 실패로 집계합니다.
      console.error("Claude 처리 실패", err);
      enrichFailed = targets.length;
    }
  }

  return {
    added: inserted.length,
    skipped: unique.length - inserted.length,
    enriched,
    enrichFailed,
    failedFeeds,
  };
}

import { db } from "@/db";
import { articles } from "@/db/schema";
import { FEEDS, MAX_PER_FEED, WINDOW_HOURS } from "./feeds";
import { fetchFeed, type FeedItem } from "./parse";

export type IngestResult = {
  added: number;
  skipped: number;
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

  if (unique.length === 0) {
    return { added: 0, skipped: 0, failedFeeds };
  }

  // DB에 같은 URL이 이미 있으면 건너뜁니다(url unique 제약).
  const inserted = await db
    .insert(articles)
    .values(unique)
    .onConflictDoNothing({ target: articles.url })
    .returning({ id: articles.id });

  return {
    added: inserted.length,
    skipped: unique.length - inserted.length,
    failedFeeds,
  };
}

import Parser from "rss-parser";
import type { FeedSource } from "./feeds";

export type FeedItem = {
  sourceName: string;
  url: string;
  titleOriginal: string;
  // Claude 요약 전 임시로 summaryKo에 넣을 원문 요약
  summaryKo: string | null;
  author: string | null;
  publishedAt: Date;
};

const SUMMARY_MAX_LENGTH = 300;

// HTML 태그·엔티티를 걷어내고 공백을 정리해 일정 길이로 자릅니다.
function toPlainSummary(raw: string | undefined): string | null {
  if (!raw) return null;
  const text = raw
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;|&#8217;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return null;
  return text.length > SUMMARY_MAX_LENGTH
    ? `${text.slice(0, SUMMARY_MAX_LENGTH).trimEnd()}…`
    : text;
}

// 같은 기사가 다른 주소로 들어오지 않도록 URL을 정규화합니다.
// 해시, 추적용 쿼리(utm_* 등), 호스트 대소문자, 끝의 슬래시 차이를 없앱니다.
export function normalizeUrl(raw: string): string | null {
  try {
    const u = new URL(raw);
    u.hash = "";
    for (const key of [...u.searchParams.keys()]) {
      if (/^(utm_|fbclid$|gclid$|ref$|guccounter$)/i.test(key)) {
        u.searchParams.delete(key);
      }
    }
    if (u.pathname.length > 1) u.pathname = u.pathname.replace(/\/+$/, "");
    return u.toString();
  } catch {
    return null;
  }
}

// 기본 요청은 TechCrunch(Cloudflare)에서 응답 없이 멈추므로 헤더를 명시합니다.
// 브라우저 User-Agent는 오히려 403으로 차단됩니다.
const parser = new Parser({
  timeout: 10_000,
  headers: {
    "User-Agent": "ai-news-reader/1.0",
    Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml",
  },
});

// 피드를 읽어 공통 형태로 정규화합니다. 링크·제목·발행일이 없는 항목은 버립니다.
export async function fetchFeed(feed: FeedSource): Promise<FeedItem[]> {
  const result = await parser.parseURL(feed.url);
  const items: FeedItem[] = [];

  for (const item of result.items) {
    const url = item.link ? normalizeUrl(item.link.trim()) : null;
    const title = item.title?.trim();
    const dateString = item.isoDate ?? item.pubDate;
    const publishedAt = dateString ? new Date(dateString) : null;

    if (!url || !title || !publishedAt || Number.isNaN(publishedAt.getTime())) {
      continue;
    }

    items.push({
      sourceName: feed.sourceName,
      url,
      titleOriginal: title,
      summaryKo: toPlainSummary(
        item.contentSnippet ?? item.summary ?? item.content,
      ),
      author: item.creator?.trim() || null,
      publishedAt,
    });
  }

  return items;
}

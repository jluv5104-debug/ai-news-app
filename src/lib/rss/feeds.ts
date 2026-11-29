export type FeedSource = { sourceName: string; url: string };

export const FEEDS: FeedSource[] = [
  {
    sourceName: "TechCrunch",
    url: "https://techcrunch.com/category/artificial-intelligence/feed/",
  },
  {
    sourceName: "The Verge",
    url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml",
  },
];

// 가져올 기간(시간)과 피드당 최대 기사 수
export const WINDOW_HOURS = 24;
export const MAX_PER_FEED = 10;

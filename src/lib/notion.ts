import "server-only";
import { Client, isFullPage } from "@notionhq/client";

// Notion 속성 이름은 "AI 뉴스 북마크" 데이터베이스 기준입니다.
// 제목은 title, 나머지는 모두 텍스트(rich_text) 속성입니다.
export type NotionArticle = {
  title: string;
  summary: string | null;
  category: string | null;
  source: string;
  author: string | null;
  publishedAt: string;
  url: string;
};

// rich_text 한 덩어리는 2000자까지만 허용됩니다.
const MAX_TEXT = 2000;

let client: Client | null = null;
let dataSourceId: string | null = null;

function getClient(): Client {
  const token = process.env.NOTION_TOKEN;
  if (!token) throw new Error("NOTION_TOKEN이 설정되지 않았습니다.");
  client ??= new Client({ auth: token });
  return client;
}

// 데이터베이스 ID로 첫 번째 데이터 소스 ID를 찾습니다.
async function getDataSourceId(): Promise<string> {
  if (dataSourceId) return dataSourceId;
  const databaseId = process.env.NOTION_DATABASE_ID;
  if (!databaseId) throw new Error("NOTION_DATABASE_ID가 설정되지 않았습니다.");

  const database = await getClient().databases.retrieve({
    database_id: databaseId,
  });
  const id =
    "data_sources" in database ? database.data_sources[0]?.id : undefined;
  if (!id) throw new Error("Notion 데이터 소스를 찾을 수 없습니다.");
  dataSourceId = id;
  return id;
}

function text(value: string | null) {
  return {
    rich_text: value
      ? [{ type: "text" as const, text: { content: value.slice(0, MAX_TEXT) } }]
      : [],
  };
}

// 원문 링크가 같은 페이지가 이미 있으면 그 ID를 돌려줍니다(중복 저장 방지).
export async function findNotionPageByUrl(url: string): Promise<string | null> {
  const result = await getClient().dataSources.query({
    data_source_id: await getDataSourceId(),
    filter: { property: "원문링크", rich_text: { equals: url } },
    page_size: 1,
  });
  const page = result.results.find(isFullPage);
  return page?.id ?? null;
}

export async function createNotionPage(article: NotionArticle): Promise<string> {
  const page = await getClient().pages.create({
    parent: { type: "data_source_id", data_source_id: await getDataSourceId() },
    properties: {
      제목: {
        title: [
          {
            type: "text",
            text: { content: article.title.slice(0, MAX_TEXT) },
          },
        ],
      },
      요약: text(article.summary),
      카테고리: text(article.category),
      출처: text(article.source),
      작성자: text(article.author),
      발행일: text(article.publishedAt),
      원문링크: text(article.url),
    },
  });
  return page.id;
}

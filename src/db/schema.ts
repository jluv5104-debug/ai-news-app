import {
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  // Claude 분류 시 참고할 기준 힌트
  description: text("description"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const articles = pgTable(
  "articles",
  {
    id: serial("id").primaryKey(),
    sourceName: text("source_name").notNull(),
    // 원문 URL 기준 중복 방지
    url: text("url").notNull().unique(),
    // RSS에 작성자 정보가 없을 수 있음
    author: text("author"),
    titleOriginal: text("title_original").notNull(),
    // Claude 번역·요약 전에는 null (카드에서는 원문 제목을 표시)
    titleKo: text("title_ko"),
    summaryKo: text("summary_ko"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    // 카테고리 삭제 시 null → '미분류'
    categoryId: integer("category_id").references(() => categories.id, {
      onDelete: "set null",
    }),
    fetchedAt: timestamp("fetched_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    notionPageId: text("notion_page_id"),
  },
  (table) => [index("articles_category_id_idx").on(table.categoryId)],
);

export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type Article = typeof articles.$inferSelect;
export type NewArticle = typeof articles.$inferInsert;

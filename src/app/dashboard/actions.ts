"use server";

import { auth } from "@clerk/nextjs/server";
import { eq, or } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";
import { HEX_COLOR, SLUG } from "@/lib/category-color";
import { createNotionPage, findNotionPageByUrl } from "@/lib/notion";
import { ingestFeeds, type IngestResult } from "@/lib/rss/ingest";

export type FetchNewsState =
  | { status: "idle" }
  | { status: "success"; result: IngestResult }
  | { status: "error"; message: string };

export type CreateCategoryInput = { name: string; slug: string; color: string };
export type CreateCategoryResult =
  | { ok: true }
  | { ok: false; field?: "name" | "slug" | "color"; message: string };

export async function createCategoryAction(
  input: CreateCategoryInput,
): Promise<CreateCategoryResult> {
  const { userId } = await auth();
  if (!userId) return { ok: false, message: "로그인이 필요합니다." };

  const name = String(input.name ?? "").trim();
  const slug = String(input.slug ?? "").trim();
  const color = String(input.color ?? "").trim();

  if (!name || name.length > 30) {
    return { ok: false, field: "name", message: "이름은 1~30자로 입력해 주세요." };
  }
  if (!SLUG.test(slug) || slug.length > 40) {
    return {
      ok: false,
      field: "slug",
      message: "슬러그는 영어 소문자, 숫자, 하이픈만 쓸 수 있습니다.",
    };
  }
  if (!HEX_COLOR.test(color)) {
    return { ok: false, field: "color", message: "색상 코드는 #RRGGBB 형식이어야 합니다." };
  }

  const existing = await db
    .select({ name: categories.name, slug: categories.slug })
    .from(categories)
    .where(or(eq(categories.name, name), eq(categories.slug, slug)));
  if (existing.some((c) => c.name === name)) {
    return { ok: false, field: "name", message: "이미 있는 이름입니다." };
  }
  if (existing.some((c) => c.slug === slug)) {
    return { ok: false, field: "slug", message: "이미 있는 슬러그입니다." };
  }

  try {
    await db.insert(categories).values({ name, slug, color: color.toUpperCase() });
  } catch (err) {
    // 동시에 같은 값이 들어온 경우(unique 위반)
    const code =
      (err as { code?: string; cause?: { code?: string } })?.code ??
      (err as { cause?: { code?: string } })?.cause?.code;
    if (code === "23505") {
      return { ok: false, message: "이미 있는 이름 또는 슬러그입니다." };
    }
    console.error("카테고리 저장 실패", err);
    return { ok: false, message: "카테고리를 저장하지 못했습니다." };
  }

  revalidatePath("/dashboard");
  return { ok: true };
}

export type SaveToNotionResult = { ok: true } | { ok: false; message: string };

const publishedFormatter = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Seoul",
}); // YYYY-MM-DD

export async function saveToNotionAction(
  articleId: number,
): Promise<SaveToNotionResult> {
  const { userId } = await auth();
  if (!userId) return { ok: false, message: "로그인이 필요합니다." };
  if (!Number.isInteger(articleId) || articleId <= 0) {
    return { ok: false, message: "잘못된 기사입니다." };
  }

  const [row] = await db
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
    })
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(eq(articles.id, articleId));
  if (!row) return { ok: false, message: "기사를 찾을 수 없습니다." };
  if (row.notionPageId) return { ok: true };

  try {
    // 원문 링크가 같은 페이지가 Notion에 이미 있으면 새로 만들지 않습니다.
    const pageId =
      (await findNotionPageByUrl(row.url)) ??
      (await createNotionPage({
        title: row.titleKo ?? row.titleOriginal,
        summary: row.summaryKo,
        category: row.categoryName ?? "미분류",
        source: row.sourceName,
        author: row.author,
        publishedAt: publishedFormatter.format(row.publishedAt ?? row.fetchedAt),
        url: row.url,
      }));
    await db
      .update(articles)
      .set({ notionPageId: pageId })
      .where(eq(articles.id, row.id));
  } catch (err) {
    console.error("Notion 저장 실패", err);
    return { ok: false, message: "저장하지 못했습니다." };
  }

  revalidatePath("/dashboard");
  return { ok: true };
}

export type DeleteArticleResult = { ok: true } | { ok: false; message: string };

export async function deleteArticleAction(
  articleId: number,
): Promise<DeleteArticleResult> {
  const { userId } = await auth();
  if (!userId) return { ok: false, message: "로그인이 필요합니다." };
  if (!Number.isInteger(articleId) || articleId <= 0) {
    return { ok: false, message: "잘못된 기사입니다." };
  }

  try {
    await db.delete(articles).where(eq(articles.id, articleId));
  } catch (err) {
    console.error("기사 삭제 실패", err);
    return { ok: false, message: "삭제하지 못했습니다." };
  }

  revalidatePath("/dashboard");
  return { ok: true };
}

export async function fetchNewsAction(): Promise<FetchNewsState> {
  const { userId } = await auth();
  if (!userId) {
    return { status: "error", message: "로그인이 필요합니다." };
  }

  try {
    const result = await ingestFeeds();
    revalidatePath("/dashboard");
    return { status: "success", result };
  } catch (err) {
    console.error("뉴스 가져오기 실패", err);
    return { status: "error", message: "뉴스를 가져오지 못했습니다." };
  }
}

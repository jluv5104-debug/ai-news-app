import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { articles } from "@/db/schema";
import { ENRICH_MODEL, getAnthropic } from "./client";

export type CategoryHint = { id: number; name: string; description: string | null };

export type EnrichTarget = {
  id: number;
  titleOriginal: string;
  summaryOriginal: string;
};

type EnrichOutput = { titleKo: string; summaryKo: string; category: string };

const UNCATEGORIZED = "미분류";
const CONCURRENCY = 5;

async function enrichOne(
  target: EnrichTarget,
  categories: CategoryHint[],
): Promise<EnrichOutput> {
  const names = [...categories.map((c) => c.name), UNCATEGORIZED];
  const categoryList = categories
    .map((c) => `- ${c.name}${c.description ? `: ${c.description}` : ""}`)
    .join("\n");

  const response = await getAnthropic().messages.create({
    model: ENRICH_MODEL,
    max_tokens: 1024,
    system:
      "당신은 AI 뉴스 편집자입니다. 영어 기사의 제목을 자연스러운 한국어로 번역하고, " +
      "2~3문장의 한국어 요약을 작성하고, 주어진 카테고리 중 하나로 분류합니다. " +
      "회사명·제품명·모델명은 원문 표기를 유지합니다. 요약에 원문에 없는 내용을 추가하지 않습니다.",
    messages: [
      {
        role: "user",
        content:
          `카테고리 목록:\n${categoryList}\n- ${UNCATEGORIZED}: 위 어디에도 맞지 않을 때\n\n` +
          `제목: ${target.titleOriginal}\n요약: ${target.summaryOriginal}`,
      },
    ],
    tools: [
      {
        name: "save_article",
        description: "번역·요약·분류 결과를 저장합니다.",
        input_schema: {
          type: "object",
          properties: {
            titleKo: { type: "string", description: "한국어 제목" },
            summaryKo: { type: "string", description: "한국어 요약(2~3문장)" },
            category: { type: "string", enum: names },
          },
          required: ["titleKo", "summaryKo", "category"],
        },
      },
    ],
    tool_choice: { type: "tool", name: "save_article" },
  });

  const block = response.content.find((b) => b.type === "tool_use");
  if (!block || block.type !== "tool_use") {
    throw new Error("Claude 응답에 구조화된 결과가 없습니다.");
  }
  const out = block.input as Partial<EnrichOutput>;
  if (!out.titleKo || !out.summaryKo) {
    throw new Error("Claude 응답이 비어 있습니다.");
  }
  return {
    titleKo: out.titleKo,
    summaryKo: out.summaryKo,
    category: out.category ?? UNCATEGORIZED,
  };
}

export async function enrichArticles(
  targets: EnrichTarget[],
  categories: CategoryHint[],
): Promise<{ enriched: number; failed: number }> {
  let enriched = 0;
  let failed = 0;
  let next = 0;

  // 동시 실행 수를 제한한 간단한 워커 풀
  async function worker() {
    while (next < targets.length) {
      const target = targets[next++];
      try {
        const out = await enrichOne(target, categories);
        // 목록에 없는 카테고리면 미분류(null)로 저장합니다.
        const categoryId = categories.find((c) => c.name === out.category)?.id ?? null;
        await db
          .update(articles)
          .set({ titleKo: out.titleKo, summaryKo: out.summaryKo, categoryId })
          .where(eq(articles.id, target.id));
        enriched++;
      } catch (err) {
        failed++;
        console.error(`기사 ${target.id} 처리 실패`, err);
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, targets.length) }, worker),
  );
  return { enriched, failed };
}

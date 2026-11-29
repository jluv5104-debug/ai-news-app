"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { ingestFeeds, type IngestResult } from "@/lib/rss/ingest";

export type FetchNewsState =
  | { status: "idle" }
  | { status: "success"; result: IngestResult }
  | { status: "error"; message: string };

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

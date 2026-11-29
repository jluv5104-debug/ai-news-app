// 개발용 예제 데이터 삽입 스크립트 (재실행해도 중복 생성되지 않음)
// 실행: npx tsx src/db/seed-sample.ts
import { config } from "dotenv";

config({ path: ".env.local" });

const categorySeeds = [
  { name: "모델", slug: "model", color: "#BFDBFE", description: "새 AI 모델 공개, 성능 비교, 벤치마크" },
  { name: "제품", slug: "product", color: "#BBF7D0", description: "AI 기능이 들어간 서비스·앱·기기 출시" },
  { name: "연구", slug: "research", color: "#DDD6FE", description: "논문, 새로운 기법, 연구 성과" },
  { name: "정책", slug: "policy", color: "#FDE68A", description: "규제, 법안, 정부 정책" },
  { name: "투자", slug: "investment", color: "#FBCFE8", description: "투자 유치, 인수합병, 기업 가치" },
];

const articleSeeds = [
  {
    category: "모델",
    sourceName: "TechCrunch",
    author: "Maya Chen",
    url: "https://techcrunch.com/2026/11/24/example-open-model-rivals-frontier/",
    titleOriginal:
      "Open-source lab releases model that rivals frontier systems on coding benchmarks",
    titleKo: "오픈소스 연구소, 코딩 벤치마크에서 최상위 모델에 필적하는 모델 공개",
    summaryKo:
      "한 오픈소스 AI 연구소가 코딩 벤치마크에서 상용 최상위 모델과 비슷한 점수를 낸 새 모델을 공개했다. 가중치는 누구나 내려받아 쓸 수 있으며, 추론 비용이 낮아 소규모 팀도 도입하기 쉽다는 평가다.",
    publishedAt: new Date("2026-11-24T09:00:00Z"),
  },
  {
    category: "제품",
    sourceName: "The Verge",
    author: "Daniel Ortiz",
    url: "https://www.theverge.com/2026/11/25/example-ai-email-assistant-launch",
    titleOriginal:
      "Google's new AI email assistant can draft replies in your own writing style",
    titleKo: "구글의 새 AI 이메일 비서, 사용자의 문체로 답장 초안 작성",
    summaryKo:
      "구글이 과거 메일을 학습해 사용자의 말투로 답장 초안을 써 주는 AI 비서를 선보였다. 일정 조율과 첨부파일 요약도 지원하며, 유료 구독자부터 순차 제공된다.",
    publishedAt: new Date("2026-11-25T09:00:00Z"),
  },
  {
    category: "연구",
    sourceName: "TechCrunch",
    author: "Priya Nair",
    url: "https://techcrunch.com/2026/11/23/example-reasoning-research-paper/",
    titleOriginal:
      "Researchers show a smaller model can match larger ones on math reasoning with new training method",
    titleKo:
      "연구진, 새 학습법으로 작은 모델이 수학 추론에서 대형 모델과 대등한 성능 입증",
    summaryKo:
      "연구진이 단계별 풀이 데이터를 활용한 새 학습 방식으로, 파라미터 수가 훨씬 적은 모델이 수학 추론 평가에서 대형 모델과 비슷한 성적을 냈다고 발표했다. 학습 비용을 크게 줄일 수 있는 접근으로 주목받는다.",
    publishedAt: new Date("2026-11-23T09:00:00Z"),
  },
  {
    category: "정책",
    sourceName: "The Verge",
    author: null,
    url: "https://www.theverge.com/2026/11/22/example-eu-ai-rules-update",
    titleOriginal: "EU finalizes updated guidelines for high-risk AI systems",
    titleKo: "EU, 고위험 AI 시스템 대상 개정 지침 확정",
    summaryKo:
      "유럽연합이 고위험 AI 시스템에 적용할 개정 지침을 확정했다. 개발사는 학습 데이터 출처와 안전성 평가 결과를 문서로 제출해야 하며, 시행은 내년 하반기부터 단계적으로 이뤄진다.",
    publishedAt: new Date("2026-11-22T09:00:00Z"),
  },
  {
    category: "투자",
    sourceName: "TechCrunch",
    author: "Sam Whitfield",
    url: "https://techcrunch.com/2026/11/21/example-ai-startup-raises-series-b/",
    titleOriginal:
      "AI agent startup raises $120M Series B as enterprise demand grows",
    titleKo: "AI 에이전트 스타트업, 기업 수요 증가 속에 시리즈B 1억 2천만 달러 유치",
    summaryKo:
      "기업용 AI 에이전트를 만드는 스타트업이 시리즈B에서 1억 2천만 달러를 유치했다. 고객사의 업무 자동화 수요가 늘면서 매출이 1년 새 크게 증가했으며, 조달 자금은 인력 채용과 제품 고도화에 쓸 예정이다.",
    publishedAt: new Date("2026-11-21T09:00:00Z"),
  },
];

async function main() {
  // dotenv 로드 후에 DATABASE_URL을 읽도록 동적 import
  const { db } = await import("./index");
  const { categories, articles } = await import("./schema");

  await db.insert(categories).values(categorySeeds).onConflictDoNothing();
  const rows = await db.select().from(categories);
  const idByName = new Map(rows.map((c) => [c.name, c.id]));

  const inserted = await db
    .insert(articles)
    .values(
      articleSeeds.map(({ category, ...article }) => ({
        ...article,
        categoryId: idByName.get(category) ?? null,
      })),
    )
    .onConflictDoNothing()
    .returning({ id: articles.id });

  console.log(
    `카테고리 ${rows.length}개 확인, 기사 ${inserted.length}개 새로 삽입`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

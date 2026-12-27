# AI 뉴스 수집기

해외 AI 뉴스를 RSS로 수집하고, Claude API로 **한국어 번역·요약·카테고리 분류**를 한 뒤 카드 형태로 보여주는 웹앱입니다. 마음에 드는 뉴스는 버튼 한 번으로 **Notion 데이터베이스**에 저장할 수 있습니다.

혼자 또는 소수 지인이 쓰는 앱이며, 로그인해야만 사용할 수 있습니다.

## 주요 기능

- **로그인**: Clerk로 로그인한 사용자만 앱을 사용할 수 있습니다.
- **뉴스 가져오기**: 버튼을 누르면 RSS 피드(TechCrunch AI, The Verge AI)에서 최근 24시간 이내 기사를 피드당 최대 10개까지 가져옵니다. 원문 URL 기준으로 중복 저장을 막습니다.
- **번역·요약·분류**: 기사마다 Claude가 한국어 제목, 한국어 요약, 카테고리를 만듭니다.
- **뉴스 카드**: 카테고리, 한국어 제목·요약, 출처, 작성자, 발행일, 원문 링크를 보여주고 페이지네이션을 지원합니다.
- **카테고리**: 칩으로 필터링하고, 새 카테고리를 추가할 수 있습니다. 카테고리는 전체 사용자가 공통으로 씁니다.
- **Notion 저장**: 카드의 **뉴스저장** 버튼을 누르면 Notion DB에 페이지가 만들어지고, 버튼이 **저장됨**으로 바뀝니다. 원문 링크 기준으로 중복 저장을 막습니다.

## 기술 스택

| 영역 | 선택 |
|---|---|
| 프레임워크 | Next.js 16 (App Router), React 19, TypeScript |
| 스타일 | Tailwind CSS v4 |
| 로그인 | Clerk |
| 데이터베이스 | Neon Postgres + Drizzle ORM |
| 번역·요약·분류 | Claude API (`@anthropic-ai/sdk`) |
| Notion 저장 | Notion 공식 API (`@notionhq/client`) |
| RSS | `rss-parser` |
| 호스팅 | Vercel |

Claude API와 Notion 토큰은 서버에서만 사용하며 브라우저로 노출하지 않습니다.

## 시작하기

### 1. 설치

```bash
npm install
```

### 2. 환경 변수

프로젝트 루트에 `.env.local` 파일을 만들고 아래 값을 채웁니다. 이 파일은 `.gitignore`에 포함되어 있으므로 커밋하지 마세요.

```bash
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

# Database (Neon Postgres)
DATABASE_URL=

# Claude API
ANTHROPIC_API_KEY=

# Notion
NOTION_TOKEN=
NOTION_DATABASE_ID=
```

### 3. 데이터베이스 준비

```bash
npm run db:migrate
```

초기 카테고리(모델, 제품, 연구, 정책, 투자)와 개발용 예제 데이터를 넣으려면 `src/db/seed-sample.ts`를 참고하세요.

### 4. Notion 설정

1. <https://www.notion.so/profile/integrations>에서 Internal integration을 만들고 Secret을 `NOTION_TOKEN`에 넣습니다.
2. 저장용 데이터베이스를 만듭니다. 속성 이름은 아래와 같아야 합니다.

   | 속성 | 타입 |
   |---|---|
   | 제목 | 제목(Title) |
   | 요약, 카테고리, 출처, 작성자, 발행일, 원문링크 | 텍스트 |

3. 데이터베이스 페이지의 `···` → 연결(Connections)에서 만든 integration을 추가합니다. 빠뜨리면 저장 시 404가 납니다.
4. 데이터베이스 URL의 32자리 ID를 `NOTION_DATABASE_ID`에 넣습니다.

### 5. 실행

```bash
npm run dev
```

<http://localhost:3000>에 접속해 로그인한 뒤 `/dashboard`에서 **뉴스 가져오기**를 눌러 보세요.

## 명령어

```bash
npm run dev          # 개발 서버
npm run build        # 프로덕션 빌드
npm run start        # 프로덕션 빌드 실행
npm run lint         # eslint
npm run db:generate  # Drizzle 마이그레이션 생성
npm run db:migrate   # 마이그레이션 적용
```

테스트 러너는 설정되어 있지 않습니다.

## 프로젝트 구조

```
src/
├─ app/
│  ├─ dashboard/        # 대시보드 페이지와 서버 액션(뉴스 가져오기, 카테고리 추가, Notion 저장)
│  ├─ layout.tsx
│  └─ page.tsx
├─ components/          # 뉴스 카드, 카테고리 바, 저장 버튼 등
├─ db/                  # Drizzle 스키마와 클라이언트
├─ lib/
│  ├─ ai/               # Claude 번역·요약·분류
│  ├─ rss/              # RSS 수집·파싱·저장
│  ├─ category-color.ts # 카테고리 색 계산
│  └─ notion.ts         # Notion 저장·중복 확인
└─ proxy.ts             # Clerk 요청 보호
```

## 문서

- [`PRD.md`](./PRD.md): 기능 요구사항, 데이터 모델, 구현 순서, 검증 기준
- [`ui.md`](./ui.md): 색상, 타이포그래피, 레이아웃, 카드·카테고리 바 UI 가이드
- [`CLAUDE.md`](./CLAUDE.md): Claude Code 작업 지침

## 사용한 플러그인
- Frontend Design: UI 디자인 품질 향상
- commit-commands: 깃 워크플로 자동화

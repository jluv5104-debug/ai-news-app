# CLAUDE.md

이 파일은 이 저장소에서 작업할 때 Claude Code(claude.ai/code)에게 안내를 제공합니다.

@ui.md

## 프로젝트 현황

`PRD.md`(한국어)가 무엇을 만들지에 대한 기준 문서입니다. 이 앱은 AI 뉴스 요약 앱으로, RSS(TechCrunch AI, The Verge AI)를 가져와 Claude API로 한국어 번역·요약·카테고리 분류를 하고, 카드로 보여주며, 선택한 기사를 Notion에 저장합니다. 스택은 Next.js App Router, Clerk(로그인 필수), Neon Postgres + Drizzle, Claude API, Notion 공식 API, Vercel입니다. PRD 10장에 구현 순서가, 11장에 검증 기준이 있습니다.

현재는 `create-next-app` 기본 템플릿만 존재합니다(`src/app/`에 기본 layout/page/globals.css). Clerk, Drizzle, Neon, Anthropic SDK, Notion 클라이언트, RSS 파서는 **아직 설치되지 않았습니다**.

## 명령어

```bash
npm run dev     # 개발 서버, http://localhost:3000
npm run build   # 프로덕션 빌드
npm run start   # 프로덕션 빌드 실행
npm run lint    # eslint (flat config, eslint.config.mjs)
```

테스트 러너는 설정되어 있지 않습니다.

## 커스텀 명령

- `/news-workflow <브랜치이름>` (`.claude/commands/news-workflow.md`): 새 기능 개발 워크플로. main 확인 → 새 브랜치 생성(이름이 없으면 영어 소문자-하이픈 형식으로 제안) → 개발 시작 안내 → "완료"/"done" 입력 시 변경 파일 목록과 커밋 메시지 제안 후 커밋·main 병합 → 작업 요약.

## Next.js 버전 주의사항

이 프로젝트는 이전 버전과 호환되지 않는 변경이 있는 Next.js 16 / React 19를 사용합니다(AGENTS.md에서 요구). 코드를 작성하기 전에 `node_modules/next/dist/docs/`에서 관련 가이드를 읽으세요(예: 라우팅, 데이터 페칭, 데이터 변경, 라우트 핸들러는 `01-app/01-getting-started/`, Clerk 요청 보호에 필요한 proxy 파일 규칙은 `16-proxy.md`). 예전 버전에 대한 기억에 의존하지 말고 deprecation 안내를 따르세요.

## 규칙

- UI(화면·컴포넌트) 작업 전에 `ui.md`를 읽고 그 가이드(색상, 타이포그래피, 레이아웃, 카드/카테고리 바 규칙)를 따릅니다.
- TypeScript를 사용하며, `@/*` import alias는 `src/*`에 매핑됩니다. Tailwind CSS v4를 사용합니다.
- PRD에 따라 Claude API 호출과 Notion 토큰은 서버에서만 사용해야 합니다. 환경 변수: Clerk publishable/secret 키, `DATABASE_URL`, `ANTHROPIC_API_KEY`, `NOTION_TOKEN`, `NOTION_DATABASE_ID`.

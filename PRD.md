# PRD: AI 뉴스 요약 앱

## 1. 개요
해외 AI 뉴스를 RSS로 수집하고, Claude API로 한국어 번역·요약·카테고리 분류를 한 뒤 카드 형태로 보여주는 웹앱. 마음에 드는 뉴스는 Notion에 저장할 수 있다.

## 2. 목표
- 영어 AI 뉴스를 빠르게 훑어볼 수 있도록 한국어 요약 카드로 제공
- 뉴스를 카테고리별로 자동 분류해 원하는 주제만 골라보기
- 읽은 뉴스 중 보관할 것을 Notion에 한 번에 저장

## 3. 사용자 및 규모
- 나 혼자 / 소수 지인이 사용하는 앱
- 앱 실행 시 로그인 필수
- 사용량이 적으므로 별도의 호출 제한·결제 기능은 두지 않는다

## 4. 뉴스 소스
| 소스 | RSS |
|---|---|
| TechCrunch AI | https://techcrunch.com/category/artificial-intelligence/feed/ |
| The Verge AI | https://www.theverge.com/rss/ai-artificial-intelligence/index.xml |

수집은 자동 주기 실행이 아니라, 필요할 때 사용자가 버튼을 눌러 실행한다.

## 5. 기능 요구사항
### 5.1 로그인
- 앱 실행 시 로그인 화면을 먼저 보여주고, 로그인 후에만 앱을 사용할 수 있다 (Clerk)

### 5.2 뉴스 가져오기
- '뉴스 가져오기' 버튼 클릭 시 두 RSS 피드를 읽는다
- 원문 URL 기준으로 이미 저장된 기사는 건너뛴다 (중복 방지)
- 새 기사마다 Claude가 한국어 제목 번역, 한국어 요약, 카테고리 분류를 수행한다
- 결과를 DB에 저장하고 화면을 갱신한다

### 5.3 뉴스 카드
- 표시 항목: 한국어 제목, 한국어 요약, 출처, 작성자, 발행일, 카테고리, 원문 링크
- 'Notion 저장' 버튼 포함

### 5.4 카테고리
- 가져온 뉴스는 자동으로 카테고리별로 분류된다
- 특정 카테고리의 뉴스만 필터링해서 볼 수 있다
- 카테고리는 추가, 수정, 삭제할 수 있다
- 카테고리는 전체 공통이다 (사용자별로 나누지 않음)
- 카테고리를 변경하면 이후 새로 가져오는 뉴스부터 적용한다. 기존 뉴스는 재분류하지 않는다
- 카테고리가 삭제되면 해당 뉴스는 '미분류'로 표시한다

### 5.5 Notion 저장
- 카드의 'Notion 저장' 버튼으로 선택한 뉴스를 지정된 Notion 데이터베이스에 페이지로 저장한다
- 저장 항목: 제목, 요약, 원문 링크, 카테고리
- 저장 후 페이지 ID를 기록해 중복 저장을 막고, 버튼에 저장 완료 상태를 표시한다

## 6. 기술 스택
| 영역 | 선택 |
|---|---|
| 프레임워크 | Next.js (App Router) |
| 로그인 | Clerk |
| 호스팅 | Vercel |
| 데이터베이스 | Neon (Postgres) + Drizzle |
| 번역·요약·분류 | Claude API |
| Notion 저장 | Notion 공식 API (Integration 토큰) |

Notion MCP 서버는 AI 클라이언트용 OAuth 방식이라 웹앱 서버에서 쓰기 복잡해서, 공식 API로 대체하기로 했다.

## 7. 데이터 모델
**categories**
- id, name, description(분류 기준 힌트), createdAt

**articles**
- id, sourceName, url(unique), author(nullable, 원문 작성자), titleOriginal, titleKo(nullable), summaryKo(nullable), publishedAt
- titleKo·summaryKo는 Claude 번역·요약 전에는 null이며, 이때 카드는 원문 제목을 표시한다
- categoryId (nullable, 카테고리 삭제 시 null)
- fetchedAt, notionPageId (nullable)

## 8. 환경 변수
- Clerk 키 (publishable / secret)
- `DATABASE_URL` (Neon)
- `ANTHROPIC_API_KEY`
- `NOTION_TOKEN`
- `NOTION_DATABASE_ID`

## 9. 주의점
- Claude 호출은 서버에서만 수행한다 (API 키 노출 방지)
- 한 번에 가져오는 기사는 지난 24시간 이내 발행된 것 중 피드당 최신 10개로 제한한다. 발행일이 없는 항목은 건너뛴다. 비용과 실행 시간을 제어하기 위함
- 처리 시간이 길어질 수 있으므로 병렬 처리나 진행 상태 표시를 고려한다
- Claude 분류 결과가 카테고리 목록에 없으면 '미분류'로 처리한다
- 초기 카테고리는 모델, 제품, 연구, 정책, 투자 5개를 시드한다

## 10. 구현 순서 (참고용)
1. Next.js 초기화 + Clerk 연동
2. Neon + Drizzle 스키마·마이그레이션
3. 카테고리 CRUD
4. RSS 수집 + Claude 요약·분류 + 저장
5. 카드 UI + 카테고리 필터
6. Notion 저장
7. Vercel 배포

## 11. 검증 기준
- 로그인하지 않으면 앱에 접근할 수 없다
- '뉴스 가져오기'를 연속 두 번 실행해도 중복 기사가 생기지 않는다
- 카테고리 추가·수정 후 새로 가져온 뉴스에만 반영된다
- Notion 데이터베이스에 페이지가 생성되고, 같은 뉴스를 다시 저장할 수 없다

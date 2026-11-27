# UI 가이드 — AI 뉴스 수집기

앱 이름은 **AI 뉴스 수집기**입니다. 메인 화면은 뉴스를 카드 형태로 보여주는 대시보드입니다. 스타일은 Tailwind CSS v4 유틸리티 클래스로 작성하며, 깔끔하고 읽기 편한 것을 최우선으로 합니다.

## 1. 디자인 원칙

- **읽기 우선**: 본문 텍스트 대비를 충분히 확보하고, 줄 간격을 넉넉하게 둡니다.
- **절제된 색**: 무채색(slate) 바탕에 포인트 색(indigo) 하나만 사용합니다.
- **일관된 간격**: 4px 단위(Tailwind 기본 스페이싱)만 사용합니다.
- **라이트/다크 지원**: 기존 `prefers-color-scheme` 방식에 맞춰 `dark:` 변형을 함께 작성합니다.

## 2. 색상

| 용도 | 라이트 | 다크 | Tailwind |
|---|---|---|---|
| 페이지 배경 | 흰색에 가까운 회색 | 거의 검정 | `bg-slate-50 dark:bg-slate-950` |
| 카드/표면 | 흰색 | 어두운 회색 | `bg-white dark:bg-slate-900` |
| 테두리 | 연한 회색 | 어두운 회색 | `border-slate-200 dark:border-slate-800` |
| 본문 제목 | 진한 회색 | 밝은 회색 | `text-slate-900 dark:text-slate-100` |
| 본문 텍스트 | 중간 회색 | 밝은 회색 | `text-slate-600 dark:text-slate-300` |
| 보조 텍스트 | 옅은 회색 | 옅은 회색 | `text-slate-500 dark:text-slate-400` |
| 포인트 | 인디고 | 인디고 | `indigo-600` (hover `indigo-700`) |

## 3. 타이포그래피

- 폰트: 한글 가독성을 위해 시스템 산세리프(Pretendard 도입 시 `--font-sans`로 지정). 현재 `globals.css`의 Arial 고정은 `var(--font-sans)`로 교체합니다.
- 앱 이름: `text-xl font-bold tracking-tight`
- 카드 제목: `text-lg font-semibold leading-snug`
- 카드 요약: `text-sm leading-relaxed` (본문 텍스트 색)
- 메타 정보(출처·작성자·날짜): `text-xs` (보조 텍스트 색)

## 4. 레이아웃

```
┌──────────────────────────────────────────────┐
│ 헤더: AI 뉴스 수집기              [사용자 메뉴] │
├──────────────────────────────────────────────┤
│ 카테고리 바: [전체][모델][제품]…  [+ 추가]       │
├──────────────────────────────────────────────┤
│ ┌────────┐ ┌────────┐ ┌────────┐             │
│ │ 카드   │ │ 카드   │ │ 카드   │             │
│ └────────┘ └────────┘ └────────┘             │
└──────────────────────────────────────────────┘
```

- 컨테이너: `mx-auto max-w-6xl px-4 sm:px-6`
- 카드 그리드: `grid gap-4 sm:grid-cols-2 lg:grid-cols-3`
- 섹션 간 세로 간격: `space-y-6` / 페이지 상하 여백 `py-8`

### 4.1 헤더

- `sticky top-0 z-10 border-b bg-white/80 backdrop-blur dark:bg-slate-950/80`
- 높이 `h-14`, 좌측에 앱 이름 "AI 뉴스 수집기", 우측에 Clerk `UserButton`.

### 4.2 카테고리 바 (카드 목록 바로 위)

- 한 줄로 가로 배치하고, 넘치면 가로 스크롤: `flex items-center gap-2 overflow-x-auto pb-1`
- 맨 앞에 **전체** 칩, 이어서 카테고리 칩들(초기값: 모델, 제품, 연구, 정책, 투자), 필요 시 **미분류** 칩.
- **카테고리 추가 버튼은 항상 칩 목록의 맨 끝**에 둡니다.

| 상태 | 클래스 |
|---|---|
| 기본 칩 | `shrink-0 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800` |
| 선택된 칩 | `border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-600` |
| 추가 버튼 | `shrink-0 rounded-full border border-dashed border-slate-300 px-3.5 py-1.5 text-sm text-slate-500 hover:border-indigo-500 hover:text-indigo-600` — 내용은 `+ 카테고리 추가` |

- 칩은 `<button>`이며 선택 상태에 `aria-pressed`를 지정합니다.
- 추가 버튼을 누르면 칩 자리에 입력창이 인라인으로 나타나거나 작은 모달이 열립니다. 이름을 입력하고 Enter로 저장, Esc로 취소합니다.
- 수정·삭제는 칩 hover 시 나타나는 작은 아이콘 또는 칩 우클릭/롱프레스 메뉴로 제공합니다(카테고리는 전체 공통).

## 5. 뉴스 카드

표시 항목: 카테고리, 한국어 제목, 한국어 요약, 출처, 작성자, 발행일, 원문 링크, Notion 저장 버튼.

```
┌──────────────────────────────┐
│ [모델]                        │
│ 한국어 제목이 여기에 두 줄까지  │
│ 한국어 요약 …(3줄 말줄임)       │
│                              │
│ TechCrunch · 작성자 · 3시간 전 │
│ ───────────────────────────  │
│ 원문 보기 ↗        [Notion 저장]│
└──────────────────────────────┘
```

- 카드: `flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900`
- 카테고리 배지: `inline-flex w-fit rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300` (미분류는 slate 계열 배지)
- 제목: `mt-3 line-clamp-2 text-lg font-semibold leading-snug text-slate-900 dark:text-slate-100`
- 요약: `mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300`
- 메타: `mt-4 text-xs text-slate-500 dark:text-slate-400` (구분자 `·`)
- 하단 영역: `mt-auto border-t pt-4`로 원문 링크와 버튼을 양끝 정렬(`flex items-center justify-between`). 카드 높이가 달라도 하단이 정렬되도록 `mt-auto`를 사용합니다.
- 원문 링크: `text-sm font-medium text-indigo-600 hover:underline`, `target="_blank" rel="noopener noreferrer"`
- Notion 저장 버튼: `rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800`
  - 저장 중: 비활성화 + "저장 중…"
  - 저장 완료: "저장됨 ✓" (`text-emerald-600`, 비활성화)
  - 실패: `text-red-600`로 짧은 오류 문구 표시

## 6. 상태 화면

- **로딩**: 카드와 같은 크기의 스켈레톤 (`animate-pulse`, `bg-slate-200 dark:bg-slate-800`).
- **빈 목록**: 카드 영역 중앙에 `text-sm text-slate-500`로 "표시할 뉴스가 없습니다." 안내.
- **오류**: 상단에 `rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700` 배너.

## 7. 반응형

| 구간 | 카드 열 수 | 비고 |
|---|---|---|
| 기본(모바일) | 1열 | 카테고리 바는 가로 스크롤 |
| `sm` (640px~) | 2열 | |
| `lg` (1024px~) | 3열 | 컨테이너 최대 `max-w-6xl` |

## 8. 접근성

- 포커스 링을 제거하지 않습니다: 버튼·링크에 `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600`.
- 텍스트 대비는 WCAG AA(4.5:1) 이상을 유지합니다. `text-slate-400`은 다크 모드 보조 텍스트에서만 사용합니다.
- 아이콘만 있는 버튼에는 `aria-label`을 붙입니다.
- 클릭 영역은 최소 높이 32px 이상을 확보합니다.

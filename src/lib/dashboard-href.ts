// 대시보드 URL을 만듭니다. 카테고리·검색어·페이지 중 값이 있는 것만 쿼리에 넣습니다.
export function dashboardHref({
  categoryId,
  q,
  page,
}: {
  categoryId?: number | null;
  q?: string;
  page?: number;
}) {
  const params = new URLSearchParams();
  if (categoryId) params.set("category", String(categoryId));
  if (q) params.set("q", q);
  if (page && page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/dashboard?${query}` : "/dashboard";
}

import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export default clerkMiddleware(async (auth, req) => {
  // 로그인한 사용자가 첫 페이지(/)에 오면 대시보드로 보냅니다.
  // 로그인하지 않은 사용자는 page.tsx의 로그인 화면을 그대로 봅니다.
  if (req.nextUrl.pathname === "/") {
    const { userId } = await auth();
    if (userId) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
  }
});

export const config = {
  matcher: [
    // Next.js 내부 경로와 정적 파일은 건너뜁니다.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // API 라우트는 항상 실행합니다.
    "/(api|trpc)(.*)",
  ],
};

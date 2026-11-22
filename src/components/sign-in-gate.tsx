"use client";

import { SignInButton, useClerk } from "@clerk/nextjs";
import { useEffect } from "react";

export function SignInGate() {
  const { loaded, openSignIn } = useClerk();

  // 접속하자마자 로그인 모달을 띄웁니다.
  useEffect(() => {
    if (loaded) openSignIn();
  }, [loaded, openSignIn]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-2xl font-semibold">AI 뉴스 요약</h1>
      <p className="text-zinc-600 dark:text-zinc-400">
        계속하려면 로그인이 필요합니다.
      </p>
      <SignInButton mode="modal">
        <button className="rounded-full bg-black px-5 py-2 text-white dark:bg-white dark:text-black">
          로그인
        </button>
      </SignInButton>
    </div>
  );
}

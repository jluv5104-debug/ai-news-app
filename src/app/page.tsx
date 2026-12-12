import { Show } from "@clerk/nextjs";
import { Suspense } from "react";
import { SignInGate } from "@/components/sign-in-gate";

export default function Home() {
  return (
    // Show는 요청 시점의 인증 정보를 읽으므로 Suspense로 감쌉니다.
    <Suspense fallback={<main className="flex-1" />}>
      <Show when="signed-out">
        <SignInGate />
      </Show>
      <Show when="signed-in">
        <main className="flex flex-1 items-center justify-center">
          <p>로그인되었습니다.</p>
        </main>
      </Show>
    </Suspense>
  );
}

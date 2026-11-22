import { Show } from "@clerk/nextjs";
import { SignInGate } from "@/components/sign-in-gate";

export default function Home() {
  return (
    <>
      <Show when="signed-out">
        <SignInGate />
      </Show>
      <Show when="signed-in">
        <main className="flex flex-1 items-center justify-center">
          <p>로그인되었습니다.</p>
        </main>
      </Show>
    </>
  );
}

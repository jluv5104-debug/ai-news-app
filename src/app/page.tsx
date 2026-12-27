import { SignInGate } from "@/components/sign-in-gate";

// 로그인한 사용자는 proxy.ts에서 /dashboard로 이동하므로, 여기서는 로그인 화면만 보여줍니다.
export default function Home() {
  return <SignInGate />;
}

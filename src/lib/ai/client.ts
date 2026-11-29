import "server-only";
import Anthropic from "@anthropic-ai/sdk";

export const ENRICH_MODEL = "claude-haiku-5-5";

let client: Anthropic | null = null;

export function getAnthropic(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY가 설정되지 않았습니다.");
  }
  client ??= new Anthropic();
  return client;
}

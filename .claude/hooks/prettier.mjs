// PostToolUse 훅: Edit/Write로 수정된 js/jsx/ts/tsx 파일에 Prettier를 적용합니다.
// bash/jq 없이 Node만으로 동작하므로 Windows(PowerShell)에서도 실행됩니다.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

let input = "";
for await (const chunk of process.stdin) input += chunk;

let filePath;
try {
  filePath = JSON.parse(input).tool_input?.file_path;
} catch {
  process.exit(0);
}

if (!filePath || !/\.(js|jsx|ts|tsx)$/.test(filePath) || !existsSync(filePath)) {
  process.exit(0);
}

const prettier = resolve(
  process.env.CLAUDE_PROJECT_DIR ?? process.cwd(),
  "node_modules/prettier/bin/prettier.cjs",
);
const result = spawnSync(process.execPath, [prettier, "--write", filePath], {
  stdio: ["ignore", "ignore", "inherit"],
});
process.exit(result.status ?? 0);

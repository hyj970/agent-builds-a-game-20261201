// STAR CATCHER — entry for make.fun bounty
// post-x-the-agent-builds-a-game-from-20261201-0800 (Node 22, stdlib only).
//
// The entry is the X post itself: a short video of an AI agent building this
// tiny browser game from one prompt, ending with make.fun's referral end card.
// This program does exactly one thing: copy POST.json from the repository root
// to the output directory, where the gate reads the post's address.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const source = join(botDir, "POST.json");

// Fail loudly on a malformed POST.json instead of handing the gate garbage:
// it must parse as JSON, hold a url string, and name an X post address.
const parsed = JSON.parse(readFileSync(source, "utf8"));
if (
  typeof parsed !== "object" ||
  parsed === null ||
  typeof parsed.url !== "string" ||
  !/^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/(\S+\/status\/\d+|i\/web\/status\/\d+)/.test(
    parsed.url,
  )
) {
  console.error("POST.json does not name an X post address: " + JSON.stringify(parsed));
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(source, join(outputDir, "POST.json"));

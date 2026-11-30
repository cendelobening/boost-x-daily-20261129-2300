// Boost X Daily entry — post lister and validator.
//
// Reads POSTS.json (beside this program), validates that every entry is an
// X / Twitter status URL, and prints a short report of the boost posts
// entered for the boost-x-daily-20261129-2300 bounty on make.fun.
//
// Pure Node.js standard library; runs with `node main.ts` on Node 22+.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const postFile = join(here, "POSTS.json");

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

let raw: string;
try {
  raw = readFileSync(postFile, "utf8");
} catch {
  fail(`POSTS.json not found next to main.ts (looked in ${here})`);
}

let data: { posts?: unknown; playCode?: unknown };
try {
  data = JSON.parse(raw);
} catch {
  fail("POSTS.json is not valid JSON");
}

const posts = data.posts;
if (!Array.isArray(posts) || posts.length === 0) {
  fail('POSTS.json must carry a non-empty "posts" array');
}

function isStatusUrl(value: unknown): boolean {
  if (typeof value !== "string") return false;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  // Strict shape: plain https, no credentials, no port tricks, bare host only.
  if (url.protocol !== "https:") return false;
  if (url.username !== "" || url.password !== "" || url.port !== "") return false;
  if (url.hostname !== "x.com" && url.hostname !== "www.x.com" &&
      url.hostname !== "twitter.com" && url.hostname !== "www.twitter.com") {
    return false;
  }
  // A status URL looks like /<handle>/status/<numeric id>; X handles are
  // 1-15 chars of letters, digits and underscores, and ids run 1-25 digits.
  const parts = url.pathname.split("/").filter((p) => p.length > 0);
  if (parts.length !== 3 || parts[1] !== "status") return false;
  if (!/^[A-Za-z0-9_]{1,15}$/.test(parts[0])) return false;
  return /^\d{1,25}$/.test(parts[2]);
}

for (const post of posts) {
  if (!isStatusUrl(post)) {
    fail(`not an X status URL: ${String(post)}`);
  }
}

console.log("Boost X Daily entry — entered posts");
console.log("====================================");
posts.forEach((post, index) => {
  console.log(`${index + 1}. ${post as string}`);
});
console.log(`total: ${posts.length} boost post(s), all valid X status URLs`);
if (typeof data.playCode === "string" && data.playCode.length > 0) {
  console.log(`play code: ${data.playCode}`);
}

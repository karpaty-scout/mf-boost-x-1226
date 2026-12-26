// boost-x-daily entry: hands the four X post addresses to the grader's output dir.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

type PostList = { posts: string[] };

const POST_PATTERN = /^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/(i\/web|[A-Za-z0-9_]+)\/status\/\d+$/;
const ROOT = resolve(process.cwd());
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ? resolve(process.env.MAKEFUN_OUTPUT_DIR) : "/output";

function readPosts(): PostList {
  const raw = readFileSync(join(ROOT, "POSTS.json"), "utf8");
  const parsed = JSON.parse(raw) as PostList;
  if (!Array.isArray(parsed.posts) || parsed.posts.length < 1 || parsed.posts.length > 4) {
    throw new Error("POSTS.json must hold a posts array of 1 to 4 addresses");
  }
  const seen = new Set<string>();
  const posts: string[] = [];
  for (const address of parsed.posts) {
    if (typeof address !== "string" || !POST_PATTERN.test(address)) {
      throw new Error("unexpected post address: " + String(address));
    }
    const id = address.split("/").pop() as string;
    if (seen.has(id)) continue;
    seen.add(id);
    posts.push(address);
  }
  return { posts };
}

function publish(list: PostList): string {
  mkdirSync(OUT_DIR, { recursive: true });
  const payload = JSON.stringify(list, null, 2) + "\n";
  const target = join(OUT_DIR, "POSTS.json");
  writeFileSync(target, payload, "utf8");
  return target;
}

const list = readPosts();
const written = publish(list);
for (const [index, address] of list.posts.entries()) {
  console.log("post " + (index + 1) + ": " + address);
}
console.log("wrote " + list.posts.length + " post addresses to " + written);

const ids = list.posts.map((address) => address.split("/").pop() as string);
if (new Set(ids).size !== ids.length) {
  throw new Error("POSTS.json names the same post twice");
}
console.log("ids: " + ids.join(", "));

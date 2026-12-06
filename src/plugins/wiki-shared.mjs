// 위키 링크 처리 공용 함수 (remark 플러그인과 페이지 코드가 함께 씀)
import fs from 'node:fs';
import path from 'node:path';
import { slug as githubSlug } from 'github-slugger';

const WIKI_DIR = path.resolve('src/content/wiki');

/** Astro glob 로더가 만드는 id 와 같은 규칙으로 정규화 */
export function toId(name) {
  return String(name).trim().split('/').map((s) => githubSlug(s)).join('/');
}

/** 지금 있는 문서들의 id → 제목 */
export function scanArticles() {
  const map = new Map();
  if (!fs.existsSync(WIKI_DIR)) return map;
  for (const rel of fs.readdirSync(WIKI_DIR, { recursive: true })) {
    if (!String(rel).endsWith('.md')) continue;
    const raw = fs.readFileSync(path.join(WIKI_DIR, rel), 'utf8');
    const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
    const slug = fm.match(/^slug:\s*['"]?(.+?)['"]?\s*$/m)?.[1];
    const title = fm.match(/^title:\s*['"]?(.+?)['"]?\s*$/m)?.[1];
    const id = slug ?? toId(String(rel).split(path.sep).join('/').replace(/\.md$/, '')).replace(/\/index$/, '');
    map.set(id, title ?? id);
  }
  return map;
}

/** 문서 id → 주소 */
export function wikiPath(base, id) {
  return `${(base || '/').replace(/\/$/, '')}/wiki/${id}`;
}

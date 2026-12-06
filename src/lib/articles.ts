import { getCollection, type CollectionEntry } from 'astro:content';
import { execFileSync } from 'node:child_process';
import { SITE } from '../site.config';
import { langPrefix, type Lang } from '../i18n';

export type Entry = CollectionEntry<'wiki'>;

/**
 * 한 언어로 보여 줄 문서 한 편.
 * 한국어 문서가 원본이고, 영어판은 src/content/wiki/en/ 에 같은 파일 이름으로 둡니다.
 * 영어판이 없으면 영어 화면에서도 한국어 원본을 보여 줍니다 (translated: false).
 */
export interface Doc {
  /** 주소에 쓰는 id (언어와 상관없이 같음) */
  id: string;
  lang: Lang;
  /** 이 언어로 쓰인 문서가 있는지 */
  translated: boolean;
  /** 영어판은 날짜 · 종류 · 표지 · 사진 격자 등 빠진 값을 한국어 원본에서 물려받음 */
  data: Entry['data'];
  /** 실제로 그려 낼 마크다운 */
  entry: Entry;
}

/* ───────────── 주소 ───────────── */

export function withBase(p: string) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return base + (p.startsWith('/') ? p : '/' + p);
}
/** 언어별 주소: ('/works', 'en') → /en/works,  ('/', 'en') → /en/ */
export const langUrl = (p: string, lang: Lang) => withBase(langPrefix(lang) + p);
export const articleUrl = (id: string, lang: Lang = 'ko') => withBase(`${langPrefix(lang)}/wiki/${id}`);

const gh = `https://github.com/${SITE.repo}`;
export const editUrl = (d: Doc) => (d.entry.filePath ? `${gh}/edit/${SITE.branch}/${d.entry.filePath}` : gh);
export const historyUrl = (d: Doc) => (d.entry.filePath ? `${gh}/commits/${SITE.branch}/${d.entry.filePath}` : `${gh}/commits`);

/* ───────────── 불러오기 ───────────── */

const isEn = (e: Entry) => e.id.startsWith('en/');
const defined = <T extends object>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as Partial<T>;

/** 한 언어의 모든 문서 */
export async function getDocs(lang: Lang = 'ko'): Promise<Doc[]> {
  const all = await getCollection('wiki', ({ data }) => import.meta.env.DEV || !data.draft);
  const ko = all.filter((e) => !isEn(e));
  if (lang === 'ko') return ko.map((e) => ({ id: e.id, lang, translated: true, data: e.data, entry: e }));

  const en = new Map(all.filter(isEn).map((e) => [e.id.slice(3), e]));
  return ko.map((k) => {
    const e = en.get(k.id);
    if (!e) return { id: k.id, lang, translated: false, data: k.data, entry: k };
    // 종류 · 공개 여부는 늘 원본을 따름 (영어판의 기본값이 덮어쓰지 않게)
    const data = { ...k.data, ...defined(e.data), kind: k.data.kind, draft: k.data.draft || e.data.draft };
    return { id: k.id, lang, translated: true, data, entry: e };
  });
}

const byDateDesc = (a: Doc, b: Doc) => (b.data.date?.getTime() ?? 0) - (a.data.date?.getTime() ?? 0);

/** blog: kind 가 blog 이고 date 가 있는 문서, 최신순 */
export async function getPosts(lang: Lang = 'ko') {
  return (await getDocs(lang)).filter((d) => d.data.kind === 'blog' && d.data.date).sort(byDateDesc);
}

/** works: kind 가 work 인 문서, 최신순 (날짜 없는 것은 맨 뒤) */
export async function getWorks(lang: Lang = 'ko') {
  return (await getDocs(lang)).filter((d) => d.data.kind === 'work').sort(byDateDesc);
}

/** 머리말 메뉴에서 어느 칸에 밑줄을 칠지 */
export type Section = 'about' | 'blog' | 'works';
export function sectionOf(d: Doc): Section | undefined {
  if (d.id === 'about') return 'about';
  if (d.data.kind === 'work') return 'works';
  return d.data.date ? 'blog' : undefined;
}

/* ───────────── 마지막 편집 시각 (git) ───────────── */

const modCache = new Map<string, Date>();

/** git 마지막 커밋 시각. 기록이 없으면 updated → date → 지금 */
export function lastModified(d: Doc): Date {
  const fallback = d.data.updated ?? d.data.date ?? new Date();
  const file = d.entry.filePath;
  if (!file) return fallback;
  if (modCache.has(file)) return modCache.get(file)!;
  let result = fallback;
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cI', '--', file], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (out) result = new Date(out);
  } catch {
    /* git 저장소가 아님 */
  }
  modCache.set(file, result);
  return result;
}

/* ───────────── 요약 (링크 미리보기) ───────────── */

function plainText(md: string, titles: Map<string, string>) {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^\[\^[^\]]+\]:.*$/gm, ' ')
    .replace(/\[\^[^\]]+\]/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[\[([^\]|]+?)(?:\\?\|([^\]]+?))?\]\]/g, (_, a, b) => b ?? titles.get(a.trim()) ?? a)
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}(>|[-*+]|\d+\.)\s+/gm, '')
    .replace(/^\|.*\|$/gm, ' ')
    .replace(/[*_`~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** 첫 소제목 앞부분(도입부)만 — 위키백과 미리보기와 같은 방식 */
export function excerpt(d: Doc, docs: Doc[], len = 220) {
  const titles = new Map(docs.map((x) => [x.id, x.data.title]));
  const t = plainText((d.entry.body ?? '').split(/^#{1,6}\s/m)[0], titles);
  return t.length > len ? t.slice(0, len).replace(/\s+\S*$/, '') + '…' : t;
}

/* ───────────── 날짜 ───────────── */

const TZ = 'Asia/Seoul';
const locale = (lang: Lang) => (lang === 'en' ? 'en-US' : 'ko-KR');
export const fmtDate = (d: Date, lang: Lang = 'ko') =>
  new Intl.DateTimeFormat(locale(lang), { year: 'numeric', month: 'long', day: 'numeric', timeZone: TZ }).format(d);
export const fmtDateTime = (d: Date, lang: Lang = 'ko') =>
  new Intl.DateTimeFormat(locale(lang), { dateStyle: 'full', timeStyle: 'short', hour12: false, timeZone: TZ }).format(d);
export const isoDate = (d: Date) =>
  new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: TZ }).format(d);
/** 목록에 쓰는 짧은 날짜: 2026.12.06 */
export const dotDate = (d: Date) => isoDate(d).replaceAll('-', '.');

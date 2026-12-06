// 링크 미리보기용 문서 색인
export interface IndexEntry { id: string; url: string; title: string; excerpt: string; img: string | null; date: string | null }

let promise: Promise<IndexEntry[]> | null = null;
export const loadIndex = (url: string) => (promise ??= fetch(url).then((r) => r.json()));

export const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

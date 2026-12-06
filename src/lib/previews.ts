// 링크 미리보기 카드가 쓰는 문서 색인 (영어 /previews.json · 한국어 /ko/previews.json)
import { getImage } from 'astro:assets';
import { getDocs, articleUrl, excerpt, fmtDate } from './articles';
import type { Lang } from '../i18n';

export async function previewIndex(lang: Lang) {
  const docs = await getDocs(lang);
  const data = await Promise.all(
    docs.map(async (d) => ({
      id: d.id,
      url: articleUrl(d.id, lang),
      title: d.data.title,
      excerpt: excerpt(d, docs, 260) || d.data.description || '',
      img: d.data.cover ? (await getImage({ src: d.data.cover, width: 400 })).src : null,
      date: d.data.date ? fmtDate(d.data.date, lang) : null,
    })),
  );
  return new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}

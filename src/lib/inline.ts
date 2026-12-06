// 정보상자 값에 쓰는 인라인 문법 → HTML:  [[id]], [[id|글자]], [글자](주소), **굵게**, *기울임*
import { toId } from '../plugins/wiki-shared.mjs';
import { articleUrl, type Doc } from './articles';
import { t } from '../i18n';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function inline(src: string | number, docs: Doc[]): string {
  const lang = docs[0]?.lang ?? 'ko';
  const titles = new Map(docs.map((d) => [d.id, d.data.title]));
  return esc(String(src))
    .replace(/\[\[([^\[\]|]+?)(?:\|([^\[\]]+?))?\]\]/g, (_, target: string, label?: string) => {
      const id = toId(target);
      const title = titles.get(id);
      const text = label?.trim() || title || target.trim();
      return title
        ? `<a href="${articleUrl(id, lang)}" title="${esc(title)}">${text}</a>`
        : `<span class="new" title="${esc(t(lang).redLink)}">${text}</span>`;
    })
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, text: string, href: string) =>
      /^https?:\/\//.test(href) ? `<a class="external" rel="noopener" href="${href}">${text}</a>` : `<a href="${href}">${text}</a>`,
    )
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/\*([^*]+)\*/g, '<i>$1</i>');
}

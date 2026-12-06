// [[문서-id]] / [[문서-id|보일 글자]] → 위키 내부 링크.
// 아직 없는 문서는 빨간 글자로 표시됩니다. 표 안에서는 | 대신 \| 를 쓰세요.
import { scanArticles, toId, wikiPath } from './wiki-shared.mjs';

const PATTERN = /\[\[([^\[\]|]+?)(?:\\?\|([^\[\]]+?))?\]\]/g;
const SKIP = new Set(['link', 'linkReference', 'inlineCode', 'code', 'html', 'definition']);

const isEnFile = (file) => /[\\/]src[\\/]content[\\/]wiki[\\/]en[\\/]/.test(file?.path || file?.history?.[0] || '');

export default function remarkWikilinks({ base = '/' } = {}) {
  return (tree, file) => {
    const titles = scanArticles();
    const en = isEnFile(file);
    // 영어 화면이 기본(/), 한국어 화면은 /ko 아래
    const linkBase = en ? base : `${(base || '/').replace(/\/$/, '')}/ko/`;
    const redTitle = en ? 'This page does not exist yet' : '아직 없는 문서';

    const makeNode = (target, label) => {
      const id = toId(target);
      // 영어판에서는 영어 제목을 먼저 (영어판이 없으면 한국어 원본 제목)
      const title = (en && titles.get(`en/${id}`)) || titles.get(id);
      const text = label?.trim() || title || target.trim();
      if (!title) {
        return {
          type: 'wikiRedLink',
          data: { hName: 'span', hProperties: { className: ['new'], title: redTitle }, hChildren: [{ type: 'text', value: text }] },
        };
      }
      return {
        type: 'link',
        url: wikiPath(linkBase, id),
        title,
        children: [{ type: 'text', value: text }],
      };
    };

    const visit = (node) => {
      if (!node.children || SKIP.has(node.type)) return;
      const next = [];
      for (const child of node.children) {
        if (child.type === 'text' && child.value.includes('[[')) {
          let last = 0;
          for (const m of child.value.matchAll(PATTERN)) {
            if (m.index > last) next.push({ type: 'text', value: child.value.slice(last, m.index) });
            next.push(makeNode(m[1], m[2]));
            last = m.index + m[0].length;
          }
          if (last < child.value.length) next.push({ type: 'text', value: child.value.slice(last) });
        } else {
          visit(child);
          next.push(child);
        }
      }
      node.children = next;
    };

    visit(tree);
  };
}

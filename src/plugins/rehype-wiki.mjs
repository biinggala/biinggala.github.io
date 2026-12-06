// 마크다운 결과 HTML 을 위키백과 모양으로 다듬는 rehype 플러그인.
//
//  ![대체 글자](그림.jpg "설명")     → 오른쪽에 뜨는 섬네일 + 설명 (위키백과 thumb)
//  ![설명](그림.jpg)                 → 본문 폭 그림 + 설명
//  ![설명](https://youtu.be/ID)      → 유튜브 영상 (16:9)
//  ![설명](https://youtube.com/shorts/ID "설명") → 쇼츠 (세로, 오른쪽)
//  ![설명](https://vimeo.com/ID)     → 비메오 영상
//  표                                → wikitable 스타일 + 가로 스크롤
//  외부 링크                          → ↗ 아이콘
//  ## 소제목                         → 오른쪽에 [편집] 링크 (GitHub 편집 화면)
import path from 'node:path';

const el = (tagName, properties = {}, children = []) => ({ type: 'element', tagName, properties, children });
const text = (value) => ({ type: 'text', value });
const isWs = (n) => n.type === 'text' && !n.value.trim();

function videoEmbed(src) {
  let m;
  if ((m = src.match(/youtube\.com\/shorts\/([\w-]{6,})/)))
    return { url: `https://www.youtube-nocookie.com/embed/${m[1]}`, vertical: true };
  if ((m = src.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|live\/))([\w-]{6,})/)))
    return { url: `https://www.youtube-nocookie.com/embed/${m[1]}`, vertical: false };
  if ((m = src.match(/vimeo\.com\/(\d+)/))) return { url: `https://player.vimeo.com/video/${m[1]}`, vertical: false };
  return null;
}

function figureFor(img, en) {
  const { src = '', alt = '', title } = img.properties;
  const caption = title || alt;
  const video = videoEmbed(String(src));

  if (video) {
    const frame = el('div', { className: ['wiki-video', video.vertical ? 'is-vertical' : 'is-wide'] }, [
      el('iframe', {
        src: video.url,
        title: String(caption || (en ? 'Video' : '동영상')),
        loading: 'lazy',
        allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share',
        allowFullScreen: true,
        referrerPolicy: 'strict-origin-when-cross-origin',
      }),
    ]);
    const cls = video.vertical ? ['thumb', 'tright', 'thumb-vertical'] : ['wiki-figure'];
    return el('figure', { className: cls }, [frame, ...(caption ? [el('figcaption', {}, [text(String(caption))])] : [])]);
  }

  if (title) {
    delete img.properties.title;
    return el('figure', { className: ['thumb', 'tright'] }, [img, el('figcaption', {}, [text(String(title))])]);
  }
  return el('figure', { className: ['wiki-figure'] }, [img, ...(alt ? [el('figcaption', {}, [text(String(alt))])] : [])]);
}

export default function rehypeWiki(options = {}) {
  const { repo = '', branch = 'main', site = '' } = options;

  return (tree, file) => {
    const abs = file?.path || file?.history?.[0];
    const rel = abs ? path.relative(process.cwd(), abs).split(path.sep).join('/') : null;
    const editUrl = repo && rel && !rel.startsWith('..') ? `https://github.com/${repo}/edit/${branch}/${rel}` : null;
    const en = !!rel && rel.includes('src/content/wiki/en/');
    const L = en
      ? { edit: 'edit', editTitle: 'Edit section (GitHub)', notes: 'Notes', back: 'Back to content' }
      : { edit: '편집', editTitle: '이 문단 편집 (GitHub)', notes: '각주', back: '본문으로 돌아가기' };

    const visit = (node) => {
      if (!node.children) return;
      node.children = node.children.map((child) => {
        if (child.type !== 'element') return child;

        // 문단 안에 그림 하나만 있으면 figure 로
        if (child.tagName === 'p') {
          const kids = child.children.filter((n) => !isWs(n));
          if (kids.length === 1 && kids[0].type === 'element' && kids[0].tagName === 'img') return figureFor(kids[0], en);
        }

        // 표
        if (child.tagName === 'table') {
          child.properties.className = [...(child.properties.className || []), 'wikitable'];
          return el('div', { className: ['table-wrap'] }, [child]);
        }

        // 각주 되돌아가기 링크
        if (child.tagName === 'a' && child.properties.dataFootnoteBackref !== undefined) {
          child.properties.ariaLabel = L.back;
        }

        // 외부 링크
        if (child.tagName === 'a') {
          const href = String(child.properties.href || '');
          if (/^https?:\/\//.test(href) && !(site && href.startsWith(site))) {
            const cls = child.properties.className || [];
            if (!cls.includes('new')) child.properties.className = [...cls, 'external'];
            child.properties.rel = 'noopener';
          }
        }

        // 소제목 + [편집]
        if (child.tagName === 'h2' || child.tagName === 'h3') {
          if (child.properties.id === 'footnote-label') {
            child.properties.className = [];
            child.children = [text(L.notes)];
            return child;
          }
          visit(child);
          const wrap = el('div', { className: ['mw-heading', `mw-heading${child.tagName[1]}`] }, [child]);
          if (editUrl) {
            wrap.children.push(
              el('span', { className: ['mw-editsection'] }, [
                el('span', { className: ['mw-editsection-bracket'] }, [text('[')]),
                el('a', { href: editUrl, title: L.editTitle }, [text(L.edit)]),
                el('span', { className: ['mw-editsection-bracket'] }, [text(']')]),
              ]),
            );
          }
          return wrap;
        }

        visit(child);
        return child;
      });
    };

    visit(tree);
  };
}

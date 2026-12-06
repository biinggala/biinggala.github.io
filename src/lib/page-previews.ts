// 위키 내부 링크에 마우스를 올리면 문서 미리보기 카드 (위키백과 Page Previews)
import { loadIndex, escapeHtml, type IndexEntry } from './search-client';

const indexUrl = document.body.dataset.previewIndex;
const SCOPE = '.mw-body-content a, .infobox a';
let card: HTMLElement | null = null;
let showTimer = 0;
let hideTimer = 0;
let hovered: HTMLAnchorElement | null = null;

const pathOf = (href: string) => decodeURI(new URL(href, location.href).pathname).replace(/\/$/, '') || '/';

async function find(a: HTMLAnchorElement): Promise<IndexEntry | undefined> {
  if (!indexUrl || a.origin !== location.origin) return;
  const p = pathOf(a.href);
  if (p === pathOf(location.href)) return;
  return (await loadIndex(indexUrl)).find((e) => pathOf(e.url) === p);
}

const hide = () => {
  card?.remove();
  card = null;
};

function show(a: HTMLAnchorElement, e: IndexEntry) {
  hide();
  card = document.createElement('div');
  card.className = 'page-preview';
  card.innerHTML = `<a href="${e.url}">
    ${e.img ? `<div class="pp-image" style="background-image:url('${e.img}')"></div>` : ''}
    <div class="pp-body"><div class="pp-title">${escapeHtml(e.title)}</div><div class="pp-text">${escapeHtml(e.excerpt)}</div></div>
    ${e.date ? `<div class="pp-footer">${e.date}</div>` : ''}
  </a>`;
  document.body.appendChild(card);
  const r = a.getBoundingClientRect();
  const left = Math.min(Math.max(8, r.left + scrollX), scrollX + document.documentElement.clientWidth - card.offsetWidth - 8);
  const below = r.bottom + card.offsetHeight + 12 < innerHeight;
  card.style.left = `${left}px`;
  card.style.top = below ? `${r.bottom + scrollY + 8}px` : `${r.top + scrollY - card.offsetHeight - 8}px`;
  card.addEventListener('mouseenter', () => clearTimeout(hideTimer));
  card.addEventListener('mouseleave', () => (hideTimer = window.setTimeout(hide, 300)));
}

if (matchMedia('(hover: hover)').matches) {
  document.addEventListener('mouseover', (ev) => {
    const a = (ev.target as HTMLElement).closest<HTMLAnchorElement>(SCOPE);
    if (!a || a === hovered) return;
    hovered = a;
    clearTimeout(hideTimer);
    clearTimeout(showTimer);
    showTimer = window.setTimeout(async () => {
      const entry = await find(a);
      if (entry && hovered === a) show(a, entry);
    }, 450);
  });
  document.addEventListener('mouseout', (ev) => {
    const a = (ev.target as HTMLElement).closest<HTMLAnchorElement>(SCOPE);
    if (!a || a.contains(ev.relatedTarget as Node)) return;
    hovered = null;
    clearTimeout(showTimer);
    hideTimer = window.setTimeout(hide, 300);
  });
}

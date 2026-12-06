// 목차에서 지금 읽고 있는 문단을 굵게
const headings = [...document.querySelectorAll<HTMLElement>('.mw-body-content h2[id], .mw-body-content h3[id]')];
let current = '';
function update() {
  let slug = '';
  for (const h of headings) if (h.getBoundingClientRect().top < 90) slug = h.id;
  if (slug === current) return;
  document.querySelectorAll('.vector-toc li.active').forEach((li) => li.classList.remove('active'));
  if (slug) document.querySelectorAll(`[data-toc-slug="${CSS.escape(slug)}"]`).forEach((li) => li.classList.add('active'));
  current = slug;
}
addEventListener('scroll', update, { passive: true });
update();

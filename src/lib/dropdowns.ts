// [data-dropdown="id"] 버튼 ↔ #id 메뉴 열고 닫기
const buttons = () => [...document.querySelectorAll<HTMLElement>('[data-dropdown]')];

function closeAll(except?: HTMLElement) {
  for (const b of buttons()) {
    if (b === except) continue;
    const menu = document.getElementById(b.dataset.dropdown!);
    if (menu) menu.hidden = true;
    b.setAttribute('aria-expanded', 'false');
  }
}

document.addEventListener('click', (e) => {
  const target = e.target as HTMLElement;
  const btn = target.closest<HTMLElement>('[data-dropdown]');
  if (btn) {
    const menu = document.getElementById(btn.dataset.dropdown!);
    if (!menu) return;
    closeAll(btn);
    menu.hidden = !menu.hidden;
    btn.setAttribute('aria-expanded', String(!menu.hidden));
    return;
  }
  if (!target.closest('.dropdown-menu') || target.closest('a')) closeAll();
});
document.addEventListener('keydown', (e) => e.key === 'Escape' && closeAll());

// 밝게/어둡게 전환. 기본은 시스템 설정을 따르고, 버튼을 누르면 그 선택을 기억합니다.
// (첫 화면 깜빡임 방지용 같은 규칙이 Base.astro <head> 에도 있습니다)
const KEY = 'wiki-theme';
const root = document.documentElement;
const media = matchMedia('(prefers-color-scheme: dark)');

const apply = () => {
  const saved = localStorage.getItem(KEY);
  root.classList.toggle('theme-dark', saved ? saved === 'dark' : media.matches);
};

document.getElementById('theme-toggle')?.addEventListener('click', () => {
  localStorage.setItem(KEY, root.classList.contains('theme-dark') ? 'light' : 'dark');
  apply();
});
media.addEventListener('change', apply);

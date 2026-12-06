// 한/영 화면 글자. 영어가 기본(주소 /), 한국어는 /ko/ 아래.
export type Lang = 'ko' | 'en';
export const LANGS: Lang[] = ['ko', 'en'];

export const UI = {
  ko: {
    description: 'biinggala의 블로그',
    home: '처음으로',
    themeToggle: '밝게/어둡게 바꾸기',
    tabArticle: '문서',
    tabRead: '읽기',
    tabEdit: '편집',
    tabEditTitle: 'GitHub에서 이 문서 편집',
    tabHistory: '역사 보기',
    tabHistoryTitle: '이 문서의 편집 역사 (GitHub)',
    toc: '목차',
    tocTop: '(처음 위치)',
    date: '날짜',
    lastEdited: (when: string) => `이 문서는 ${when}에 마지막으로 편집되었습니다.`,
    noPosts: '아직 글이 없습니다.',
    noWorks: '아직 작업이 없습니다.',
    redLink: '아직 없는 문서',
    notTranslated: '',
    notFoundTitle: '문서 없음',
    notFound: (name: string) => `${name}의 문서가 없습니다.`,
    thisName: '이 이름',
  },
  en: {
    description: "biinggala's blog",
    home: 'Home',
    themeToggle: 'Toggle light/dark',
    tabArticle: 'Article',
    tabRead: 'Read',
    tabEdit: 'Edit',
    tabEditTitle: 'Edit this page on GitHub',
    tabHistory: 'View history',
    tabHistoryTitle: 'Revision history of this page (GitHub)',
    toc: 'Contents',
    tocTop: '(Top)',
    date: 'Date',
    lastEdited: (when: string) => `This page was last edited on ${when}.`,
    noPosts: 'No posts yet.',
    noWorks: 'No works yet.',
    redLink: 'This page does not exist yet',
    notTranslated: 'This page has not been translated into English yet. Showing the Korean original.',
    notFoundTitle: 'Not found',
    notFound: (name: string) => `There is no page called ${name}.`,
    thisName: 'this name',
  },
} as const;

export const t = (lang: Lang) => UI[lang];

/** 언어별 주소 앞머리: 영어 '' · 한국어 '/ko' */
export const langPrefix = (lang: Lang) => (lang === 'ko' ? '/ko' : '');

/** 주소(base 다음 부분)에서 언어 알아내기 */
export function langOfPath(rest: string): Lang {
  return /^\/ko(\/|$)/.test(rest) ? 'ko' : 'en';
}

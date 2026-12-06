/** 사이트 설정. 개인화는 대부분 이 파일 하나로 끝납니다. */
export const SITE = {
  /** 배포 주소. 저장소 이름이 <아이디>.github.io 면 그대로 두면 됩니다. */
  url: 'https://biinggala.github.io',
  /** 저장소 이름이 <아이디>.github.io 가 아니면 '/저장소이름' 으로 바꾸세요. */
  base: '/',

  /** GitHub 저장소 (편집 · 역사 보기 탭이 여기로 연결됩니다) */
  repo: 'biinggala/biinggala.github.io',
  branch: 'main',

  /** 로고 옆 이름 */
  name: 'biinggala',
  /** 이름 아래 작은 부제. 비워 두면 어디에도 안 나옵니다. */
  tagline: '' as string,
  description: 'biinggala의 블로그',
  author: 'biinggala',

  /** 머리말 왼쪽 로고 사진. public/ 폴더에 사진을 넣고 파일 이름을 적으세요. */
  photo: '/profile.jpg',
} as const;

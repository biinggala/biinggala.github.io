# biinggala — 위키백과처럼 생긴 블로그

[Astro](https://astro.build)로 만든 개인 사이트. GitHub Pages에 무료로 배포됩니다.

## 실행

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # dist/ 에 정적 사이트 생성
```

## 구성

- `/` — blog (날짜 + 제목)
- `/works` — works (표지 격자: 글 머리말에 `kind: work`)
- `/wiki/about` — about (`src/content/wiki/about.md`)
- `/wiki/문서-id` — 글 한 편 (목차, 정보상자, 각주, 편집 · 역사 보기 탭)
- `/en/...` — 같은 페이지의 영어판 (영어 글은 `src/content/wiki/en/`에 같은 파일 이름으로, 없으면 한국어 원본)

## 어디를 고치면 되나

| 하고 싶은 것 | 위치 |
|---|---|
| 이름, 부제 | `src/site.config.ts` |
| 로고 사진 | `public/`에 사진을 넣고 `site.config.ts`의 `photo` 수정 |
| 글 쓰기 | `src/content/wiki/`에 마크다운 파일 추가 (`date`가 있으면 글 목록에 올라감) |
| 색 · 글꼴 | `src/styles/wiki.css` 맨 위 변수 |
| 메뉴 · 탭 같은 화면 글자 (한/영) | `src/i18n.ts` |
| about의 inspirations | `src/content/wiki/about.md`의 `gallery` |

문법은 사이트의 '문서 쓰는 법' 글(`src/content/wiki/how-to-write.md`)에 정리돼 있습니다.
`sample-brand-film.md`는 예시이니 지우거나 바꿔 쓰세요.

## 배포 (GitHub Pages)

1. GitHub에 `biinggala.github.io` 이름으로 저장소를 만들고 푸시
2. 저장소 Settings → Pages → Source를 **GitHub Actions**로
3. 이후 `main`에 푸시할 때마다 자동 배포 (`.github/workflows/deploy.yml`)

저장소 이름을 다르게 하면 `src/site.config.ts`의 `base`를 `'/저장소이름'`으로 바꾸세요.

import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * 모든 문서는 src/content/wiki/ 안의 마크다운 파일 하나.
 * date 가 있는 문서는 blog 목록(첫 화면)에, kind: work 인 문서는 works 격자에 올라갑니다.
 * 영어판은 en/ 폴더에 같은 파일 이름으로 (빠진 값은 한국어 원본에서 물려받음).
 */
const wiki = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/wiki' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** 한 줄 요약 (검색엔진 · 링크 미리보기) */
      description: z.string().optional(),
      date: z.coerce.date().optional(),
      /** blog(기본) 또는 work — work 면 works 격자에 올라갑니다 */
      kind: z.enum(['blog', 'work']).default('blog'),
      updated: z.coerce.date().optional(),
      /** 정보상자 그림 */
      cover: image().optional(),
      coverCaption: z.string().optional(),
      /** 정보상자 맨 위 제목 (비우면 문서 제목) */
      infoboxTitle: z.string().optional(),
      /** 오른쪽 정보상자 항목 (순서대로). '# 제목' 꼴의 키는 구분 머리줄이 됩니다. */
      infobox: z.record(z.string(), z.union([z.string(), z.number(), z.date(), z.array(z.string())])).optional(),
      /** 사진 격자 (본문 아래). 평소엔 사진만, 마우스를 올리면 이름 · 설명 */
      gallery: z
        .array(
          z.object({
            image: image().optional(),
            name: z.string(),
            note: z.string().optional(),
            /** 영어 화면에서 쓸 이름 · 설명 (비우면 위의 것) */
            nameEn: z.string().optional(),
            noteEn: z.string().optional(),
            url: z.string().optional(),
          }),
        )
        .optional(),
      /** 사진 격자 위 소제목 (예: 영감) */
      galleryTitle: z.string().optional(),
      draft: z.boolean().default(false),
    }),
});

export const collections = { wiki };

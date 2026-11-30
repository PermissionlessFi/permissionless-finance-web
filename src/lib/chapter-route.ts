import { ALL_CHAPTERS } from "@/lib/toc";
import { chapterPath } from "@/lib/keywords";
import { Lang } from "@/lib/types";
import ChapterPage, { generateMetadata as generateChapterMetadata } from "@/lib/chapter-page";

/** One language's chapter params. The public slug is unchanged. */
export function chapterStaticParams() {
  return ALL_CHAPTERS.map((ch) => ({ chapter: chapterPath(ch.num) }));
}

export function chapterMetadata(lang: Lang, params: Promise<{ chapter: string }>) {
  return generateChapterMetadata({
    params: params.then(({ chapter }) => ({ lang, chapter })),
  });
}

export function chapterPage(lang: Lang, params: Promise<{ chapter: string }>) {
  return ChapterPage({
    params: params.then(({ chapter }) => ({ lang, chapter })),
  });
}

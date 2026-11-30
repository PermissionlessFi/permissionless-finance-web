import ChapterOg from "@/lib/chapter-opengraph";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Permissionless Finance";

export default function Image({ params }: { params: Promise<{ chapter: string }> }) {
  return ChapterOg({ params: params.then(({ chapter }) => ({ lang: "zh", chapter })) });
}

import { chapterMetadata, chapterPage, chapterStaticParams } from "@/lib/chapter-route";

export function generateStaticParams() {
  return chapterStaticParams();
}

export function generateMetadata({ params }: { params: Promise<{ chapter: string }> }) {
  return chapterMetadata("zh", params);
}

export default function Page({ params }: { params: Promise<{ chapter: string }> }) {
  return chapterPage("zh", params);
}

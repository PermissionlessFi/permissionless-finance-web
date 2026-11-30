import { chapterMetadata, chapterPage, chapterStaticParams } from "@/lib/chapter-route";

export function generateStaticParams() {
  return chapterStaticParams();
}

export function generateMetadata({ params }: { params: Promise<{ chapter: string }> }) {
  return chapterMetadata("en", params);
}

export default function Page({ params }: { params: Promise<{ chapter: string }> }) {
  return chapterPage("en", params);
}

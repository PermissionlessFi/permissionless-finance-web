import { RootDocument, rootMetadata } from "../root-document";
// KaTeX before globals so reading-page overrides win, including when a CDN is blocked.
import "katex/dist/katex.min.css";
import "../globals.css";

export const metadata = rootMetadata;

export default function ChineseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <RootDocument lang="zh-Hans">{children}</RootDocument>;
}

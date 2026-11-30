import type { Metadata } from "next";
import NotFoundView from "@/components/NotFoundView";
import { RootDocument, rootMetadata } from "./root-document";
import "katex/dist/katex.min.css";
import "./globals.css";

// Unmatched URLs are outside both root layouts, so name the default social
// card here. metadataBase turns that path into the public origin.
export const metadata: Metadata = {
  ...rootMetadata,
  openGraph: {
    ...rootMetadata.openGraph,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Permissionless Finance — 无需许可的金融",
      },
    ],
  },
  twitter: {
    ...rootMetadata.twitter,
    images: ["/opengraph-image"],
  },
};

export default function GlobalNotFound() {
  return (
    <RootDocument lang="en">
      <NotFoundView />
    </RootDocument>
  );
}

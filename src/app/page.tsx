import { homeJsonLd, homeMetadata } from "@/lib/seo-jsonld";
import { HomeView } from "@/components/HomeView";

export const metadata = homeMetadata("en");

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd("en")).replace(/</g, "\\u003c") }}
      />
      <HomeView initialLang="en" />
    </>
  );
}

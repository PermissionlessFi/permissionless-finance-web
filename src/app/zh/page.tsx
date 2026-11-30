import { homeJsonLd, homeMetadata } from "@/lib/seo-jsonld";
import { HomeView } from "@/components/HomeView";

export const metadata = homeMetadata("zh");

export default function ZhHomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd("zh")).replace(/</g, "\\u003c") }}
      />
      <HomeView initialLang="zh" />
    </>
  );
}

import type { Metadata } from "next";
import { SITE_URL, SITE_NAME, BOOK_TITLE, AUTHOR_NAME, AUTHOR_DESCRIPTION, AUTHOR_SAMEAS, AUTHOR_KNOWS_ABOUT, AUTHOR_DISAMBIGUATION, AUTHOR_X_HANDLE, SITE_X_HANDLE, ORG_SAMEAS, LICENSE_URL, SITE_DESCRIPTION, SITE_META_DESCRIPTION } from "./site";
import { ALL_CHAPTERS, getChapterMeta } from "./toc";
import { chapterHref } from "./keywords";
import { FLAGSHIP_KEYWORDS, chapterKeywords, keywordThings } from "./chapter-keywords";
import { CHAPTER_FAQ } from "./faq";
import { CHAPTER_ABSTRACTS } from "./chapter-abstracts";
import { chapterCitation } from "./citation";
import { Lang } from "./types";

const langTag = (lang: Lang) => (lang === "zh" ? "zh-Hans" : "en");

/** The canonical author Person entity (shared @id). `sameAs` is the primary
 *  signal search/AI engines use to resolve a Person to a Knowledge-Graph node.
 *  Because other people share the name, the node also carries the X handle as
 *  an identifier, the book's subject as knowsAbout, the project affiliation,
 *  the authored Book, and a disambiguatingDescription — all built only from
 *  identifiers already published on this site. */
function personNode() {
  const aboutUrl = `${SITE_URL}${chapterHref("en", "about")}`;
  return {
    "@type": "Person",
    "@id": `${SITE_URL}/#author`,
    name: AUTHOR_NAME,
    url: aboutUrl,
    mainEntityOfPage: { "@id": `${aboutUrl}#profile` },
    jobTitle: "Author",
    description: AUTHOR_DESCRIPTION,
    disambiguatingDescription: AUTHOR_DISAMBIGUATION,
    identifier: {
      "@type": "PropertyValue",
      propertyID: "X (Twitter) handle",
      value: AUTHOR_X_HANDLE,
      url: AUTHOR_SAMEAS[0],
    },
    knowsAbout: AUTHOR_KNOWS_ABOUT,
    affiliation: { "@id": `${SITE_URL}/#org` },
    subjectOf: { "@id": `${SITE_URL}/#book` },
    ...(AUTHOR_SAMEAS.length ? { sameAs: AUTHOR_SAMEAS } : {}),
  };
}

/** Project Organization entity (shared @id) — binds the site to @PermlessFi. */
function orgNode() {
  return {
    "@type": "Organization",
    "@id": `${SITE_URL}/#org`,
    name: SITE_NAME.en,
    alternateName: SITE_NAME.zh,
    url: SITE_URL,
    logo: `${SITE_URL}/icon.svg`,
    sameAs: ORG_SAMEAS,
    founder: { "@id": `${SITE_URL}/#author` },
  };
}

/** Book entity — shared @id so every page's structured data joins one graph. */
function bookNode(lang: Lang) {
  return {
    "@type": "Book",
    "@id": `${SITE_URL}/#book`,
    name: BOOK_TITLE[lang],
    author: { "@type": "Person", "@id": `${SITE_URL}/#author`, name: AUTHOR_NAME },
    inLanguage: langTag(lang),
    license: LICENSE_URL,
    isAccessibleForFree: true,
    bookFormat: "https://schema.org/EBook",
    url: SITE_URL,
    publisher: { "@id": `${SITE_URL}/#org` },
    description: SITE_DESCRIPTION[lang],
    alternateName:
      lang === "zh" ? "永续合约的市场微观结构" : "The Market Microstructure of Perpetual Futures",
    keywords: FLAGSHIP_KEYWORDS[lang].join(", "),
    about: keywordThings(FLAGSHIP_KEYWORDS[lang]),
  };
}

/** JSON-LD for a chapter/front-matter page: Book + this page + breadcrumb.
 *  The page node carries chapter-level keywords/about (the entity signal) and
 *  an abstract — all machine-only, no visible page change. */
export function chapterJsonLd(opts: {
  lang: Lang;
  num: string;
  title: string;
  partTitle: string;
  modified: Date | null;
  description: string;
}) {
  const { lang, num, title, partTitle, modified, description } = opts;
  const pageUrl = `${SITE_URL}${chapterHref(lang, num)}`;
  const isNumbered = /^\d+$/.test(num);
  const kw = chapterKeywords(num, lang);
  const abstract = CHAPTER_ABSTRACTS[num]?.[lang] || description;

  const common = {
    name: title,
    isPartOf: { "@id": `${SITE_URL}/#book` },
    url: pageUrl,
    inLanguage: langTag(lang),
    // Authorship + reuse terms on every page node, so an engine that lands on a
    // single chapter can attribute and cite it without resolving the Book node.
    author: { "@id": `${SITE_URL}/#author` },
    publisher: { "@id": `${SITE_URL}/#org` },
    license: LICENSE_URL,
    isAccessibleForFree: true,
    ...(isNumbered ? { creditText: chapterCitation(num, lang).apa } : {}),
    ...(abstract ? { abstract } : {}),
    ...(kw.length ? { keywords: kw.join(", "), about: keywordThings(kw) } : {}),
    ...(modified ? { dateModified: modified.toISOString() } : {}),
  };

  // The About page is the author's entity page → ProfilePage whose mainEntity
  // is the Person (Google's recommended markup for profile pages).
  const page = isNumbered
    ? { "@type": "Chapter", position: parseInt(num, 10), ...common }
    : num === "about"
      ? {
          "@type": "ProfilePage",
          "@id": `${pageUrl}#profile`,
          ...common,
          mainEntity: { "@id": `${SITE_URL}/#author` },
        }
      : { "@type": "WebPage", ...common };

  const breadcrumb = {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE_NAME[lang], item: lang === "zh" ? `${SITE_URL}/zh` : SITE_URL },
      { "@type": "ListItem", position: 2, name: isNumbered ? `${partTitle} · ${title}` : title, item: pageUrl },
    ],
  };

  const graph: object[] = [bookNode(lang), page, breadcrumb];

  // The About page is the author's entity page — attach the Person node.
  if (num === "about") graph.push(personNode());

  // FAQPage (only when the chapter has author-approved Q&A) → eligible for
  // Google "People also ask" and directly quotable by AI engines.
  const faq = CHAPTER_FAQ[num]?.[lang];
  if (faq?.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${pageUrl}#faq`,
      isPartOf: { "@id": `${SITE_URL}/#book` },
      inLanguage: langTag(lang),
      mainEntity: faq.map((it) => ({
        "@type": "Question",
        name: it.q,
        acceptedAnswer: { "@type": "Answer", text: it.a },
      })),
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

const HOME_TITLE: Record<Lang, string> = {
  en: `${SITE_NAME.en} — Perpetual Futures Microstructure`,
  zh: `${SITE_NAME.zh} — 永续合约市场微观结构`,
};

const HOME_LANGUAGES = {
  "zh-Hans": "/zh",
  en: "/",
  "x-default": "/",
} as const;

/** Per-locale title, snippet-length description, hreflang, and og:locale for `/` and `/zh`. */
export function homeMetadata(lang: Lang): Metadata {
  const title = HOME_TITLE[lang];
  const description = SITE_META_DESCRIPTION[lang];
  const path = lang === "zh" ? "/zh" : "/";
  return {
    title,
    description,
    keywords:
      lang === "zh"
        ? ["无需许可的金融", "永续合约", "市场微观结构", "资金费率", "清算级联", "加密衍生品", "开放获取"]
        : [
            "perpetual futures microstructure", "market microstructure", "perpetual futures",
            "funding rate", "liquidation cascade", "crypto derivatives", "DeFi",
            "on-chain finance", "digital assets", "永续合约", "市场微观结构", "资金费率",
          ],
    alternates: { canonical: path, languages: HOME_LANGUAGES },
    openGraph: {
      type: "website",
      url: path,
      siteName: SITE_NAME[lang],
      title,
      description,
      locale: lang === "zh" ? "zh_CN" : "en_US",
      alternateLocale: lang === "zh" ? "en_US" : "zh_CN",
    },
    twitter: {
      card: "summary_large_image",
      site: SITE_X_HANDLE,
      creator: AUTHOR_X_HANDLE,
      title,
      description,
    },
  };
}

/** JSON-LD for the homepage: WebSite + WebPage + Author + the Book with the
 *  flagship keyword entities in BOTH languages (this is the primary place the
 *  site is associated with "market microstructure", "perpetual futures", etc.).
 *  `lang` selects the page URL, description, and chapter names in hasPart. */
export function homeJsonLd(lang: Lang = "en") {
  const pageUrl = lang === "zh" ? `${SITE_URL}/zh` : SITE_URL;
  const website = {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: `${SITE_NAME.en} — ${SITE_NAME.zh}`,
    description: SITE_DESCRIPTION[lang],
    inLanguage: lang === "zh" ? ["zh-Hans", "en"] : ["en", "zh-Hans"],
    publisher: { "@id": `${SITE_URL}/#org` },
  };

  const webpage = {
    "@type": "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: HOME_TITLE[lang],
    description: SITE_DESCRIPTION[lang],
    inLanguage: langTag(lang),
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#book` },
    publisher: { "@id": `${SITE_URL}/#org` },
  };

  const author = personNode();

  const book = {
    ...bookNode(lang),
    keywords: [...FLAGSHIP_KEYWORDS.en, ...FLAGSHIP_KEYWORDS.zh].join(", "),
    about: keywordThings([...FLAGSHIP_KEYWORDS.en, ...FLAGSHIP_KEYWORDS.zh]),
    numberOfPages: ALL_CHAPTERS.filter((c) => /^\d+$/.test(c.num)).length,
    hasPart: ALL_CHAPTERS.filter((c) => /^\d+$/.test(c.num)).map((c) => ({
      "@type": "Chapter",
      position: parseInt(c.num, 10),
      name: getChapterMeta(c.num, lang)!.title,
      url: `${SITE_URL}${chapterHref(lang, c.num)}`,
    })),
    workExample: [
      { "@type": "Book", inLanguage: "en", name: BOOK_TITLE.en, url: `${SITE_URL}/en/01-digital-assets` },
      { "@type": "Book", inLanguage: "zh-Hans", name: BOOK_TITLE.zh, url: `${SITE_URL}/zh/01-digital-assets` },
    ],
  };

  return { "@context": "https://schema.org", "@graph": [website, webpage, orgNode(), author, book] };
}

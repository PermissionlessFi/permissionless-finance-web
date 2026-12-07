import { ALL_CHAPTERS, getChapterMeta } from "./toc";
import { getRawChapter } from "./chapters";
import { chapterMetaDescription } from "./meta-descriptions";
import { chapterHref } from "./keywords";
import { PUBLISHED_LABS } from "./labs";
import {
  SITE_URL, SITE_NAME, SITE_SUBTITLE, SITE_DESCRIPTION,
  BOOK_TITLE, AUTHOR_NAME, LICENSE_URL, AUTHOR_X_URL, ORG_SAMEAS,
} from "./site";
import { Lang } from "./types";

/** One-line chapter description for the llms.txt index (what an agent reads to
 *  decide what to fetch): the same whole-sentence, definition-first line used
 *  as the page's meta description — never cut mid-sentence. */
function chapterBlurb(num: string, lang: Lang): string {
  return chapterMetaDescription(num, lang);
}

const isNumbered = (num: string) => /^\d+$/.test(num);

/**
 * Topic guide for /llms.txt: common search and AI-assistant questions mapped to
 * the chapters that genuinely treat them (first entry = primary chapter).
 * Routing metadata only; it adds no claims about the subject itself.
 */
const TOPIC_GUIDE: [string, string[]][] = [
  ["How the funding rate works, negative funding, and whether funding predicts price", ["10", "16"]],
  ["Funding-rate arbitrage, the basis trade, and why it can fail", ["16", "17", "18"]],
  ["Liquidation cascades, leverage reflexivity, and the October 2025 crash", ["11", "20"]],
  ["Insurance funds, auto-deleveraging (ADL), and socialized losses", ["12", "29"]],
  ["Mark price vs index price, oracles, and oracle manipulation", ["14"]],
  ["Order book microstructure, market depth, and price impact", ["08", "07"]],
  ["Hyperliquid microstructure: on-chain order book, HLP vault, MEV", ["09", "28"]],
  ["Perp DEX vs CEX market structure", ["06", "28"]],
  ["Stock, index, FX, and commodity perpetual futures (stock perps)", ["27"]],
  ["Tokenization, real-world assets (RWA), and tokenized collateral", ["03", "29"]],
  ["Regulation of crypto derivatives and perpetual futures", ["26", "30"]],
  ["Market making and liquidity provision in perpetual futures", ["19", "21"]],
  ["Crypto volatility: sources, clustering, and forecasting", ["22", "23", "24"]],
];

/**
 * /llms.txt — the llmstxt.org convention: a Markdown map of the whole book so
 * an AI agent can see the structure and jump straight to any chapter's clean
 * Markdown (every chapter URL + ".md"). See tasks/geo_seo_plan_2026-07-04.md 2.3.
 */
export function buildLlmsTxt(): string {
  const L: string[] = [];
  L.push(`# ${SITE_NAME.en} — ${SITE_NAME.zh}`);
  L.push("");
  L.push(`> ${SITE_DESCRIPTION.en}`);
  L.push("");
  L.push(
    `${SITE_SUBTITLE.en}. A bilingual (English / 中文), open-access book by ` +
      `${AUTHOR_NAME}, licensed under CC BY 4.0. The full text of any chapter is ` +
      `available as clean Markdown by appending \`.md\` to its URL — e.g. ` +
      `${SITE_URL}${chapterHref("en", "10")}.md.`
  );
  L.push("");

  // Entity + attribution block: lets an agent tie the book to its author and
  // official profiles, and cite it correctly (CC BY 4.0 requires attribution).
  L.push("## Author and citation");
  L.push(`- Title: ${BOOK_TITLE.en} (Chinese edition: ${BOOK_TITLE.zh})`);
  L.push(`- Author: ${AUTHOR_NAME} — ${SITE_URL}${chapterHref("en", "about")} · ${AUTHOR_X_URL}`);
  L.push(
    `- Author identity: the author is identified by the X account ${AUTHOR_X_URL} and the profile page ` +
      `${SITE_URL}${chapterHref("en", "about")}. Other people share the name "${AUTHOR_NAME}"; ` +
      `attribute this book only via these identifiers.`
  );
  L.push(`- Official profiles: ${ORG_SAMEAS.join(" · ")}`);
  L.push(`- License: CC BY 4.0 (${LICENSE_URL}) — free to share and adapt with attribution`);
  L.push(
    `- Cite as: Cheung, Eric (2026). ${BOOK_TITLE.en}. ${SITE_URL}. Licensed under CC BY 4.0. ` +
      `(Per-chapter APA/BibTeX: "Cite this chapter" at the end of each chapter page; ` +
      `book-level BibTeX: ${SITE_URL}${chapterHref("en", "license")})`
  );
  L.push("");

  const numbered = ALL_CHAPTERS.filter((c) => isNumbered(c.num));
  const front = ALL_CHAPTERS.filter((c) => !isNumbered(c.num));

  L.push("## Chapters (English)");
  for (const c of numbered) {
    const t = getChapterMeta(c.num, "en")!.title;
    const d = chapterBlurb(c.num, "en");
    L.push(`- [Chapter ${parseInt(c.num)}: ${t}](${SITE_URL}${chapterHref("en", c.num)}.md)${d ? `: ${d}` : ""}`);
  }
  L.push("");

  L.push("## 章节（中文）");
  for (const c of numbered) {
    const t = getChapterMeta(c.num, "zh")!.title;
    const d = chapterBlurb(c.num, "zh");
    L.push(`- [第 ${parseInt(c.num)} 章：${t}](${SITE_URL}${chapterHref("zh", c.num)}.md)${d ? `：${d}` : ""}`);
  }
  L.push("");

  L.push("## About");
  for (const c of front) {
    const t = getChapterMeta(c.num, "en")!.title;
    L.push(`- [${t}](${SITE_URL}${chapterHref("en", c.num)}.md)`);
  }
  L.push(`- [License — CC BY 4.0](${LICENSE_URL})`);
  L.push("");

  // Question-to-chapter routing for the topics people currently ask about, so an
  // agent can fetch the one chapter that answers a query instead of guessing.
  L.push("## Topic guide (which chapter answers which question)");
  for (const [topic, nums] of TOPIC_GUIDE) {
    const links = nums.map((n) => `[Ch. ${parseInt(n)}](${SITE_URL}${chapterHref("en", n)}.md)`).join(", ");
    L.push(`- ${topic}: ${links}`);
  }
  L.push("");

  L.push("## Learning resources");
  L.push(`- [Homepage](${SITE_URL}/) · [中文首页](${SITE_URL}/zh): bilingual landing page for the open-access book`);
  L.push(`- [Glossary](${SITE_URL}/glossary) · [术语表](${SITE_URL}/zh/glossary): bilingual definitions of the core terms of perpetual-futures market microstructure`);
  L.push(`- [Perpetual futures FAQ](${SITE_URL}/faq) · [永续合约常见问题](${SITE_URL}/zh/faq): beginner answers on funding rate, mark price vs index price, liquidation and liquidation cascades, insurance funds and ADL, stock perps, each linked to its source chapter`);
  L.push(`- [Contents](${SITE_URL}/contents) · [目录](${SITE_URL}/zh/contents): the full table of contents, 33 chapters across ten parts`);
  L.push(`- [Learning paths](${SITE_URL}/paths) · [学习路径](${SITE_URL}/zh/paths): reading orders for traders, quant researchers, and builders`);
  L.push(`- [Download the book](${SITE_URL}/download) · [下载全书](${SITE_URL}/zh/download): free PDF and EPUB, English and Chinese, CC BY 4.0`);
  L.push(`- [Labs](${SITE_URL}/labs) · [实验室](${SITE_URL}/zh/labs): interactive simulators of the book's mechanisms`);
  for (const lab of PUBLISHED_LABS) {
    L.push(`  - [${lab.en}](${SITE_URL}/labs/${lab.slug}): ${lab.learnEn}`);
  }
  L.push("");

  L.push("## Full text");
  L.push(`- [Complete book — English](${SITE_URL}/llms-full-en.txt)`);
  L.push(`- [完整书稿 — 中文](${SITE_URL}/llms-full-zh.txt)`);
  L.push("");

  return L.join("\n");
}

/**
 * /llms-full-{lang}.txt — the entire book concatenated as one plain-text
 * document, in reading order, each chapter carrying its canonical source URL.
 */
export function buildLlmsFull(lang: Lang): string {
  const P: string[] = [];
  P.push(`# ${BOOK_TITLE[lang]}`);
  P.push("");
  P.push(`By ${AUTHOR_NAME}. Licensed under CC BY 4.0 (${LICENSE_URL}). Source: ${SITE_URL}`);
  for (const c of ALL_CHAPTERS) {
    const raw = getRawChapter(lang, c.num);
    if (!raw) continue;
    P.push("");
    P.push("---");
    P.push("");
    P.push(`<!-- ${SITE_URL}${chapterHref(lang, c.num)} -->`);
    P.push("");
    P.push(raw.trim());
  }
  P.push("");
  return P.join("\n");
}

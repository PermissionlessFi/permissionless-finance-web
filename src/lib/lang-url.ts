import { chapterHref, resolveChapterParam } from "./keywords";
import { Lang } from "./types";

/**
 * Hubs that already have a path locale: English at `/${hub}`, Chinese at
 * `/zh/${hub}`. This list is the route tree (`(en)/<hub>` and `(zh)/zh/<hub>`),
 * which is the same set as `HubName` in hub-pages.ts.
 * Lab simulators (`/labs/<slug>`) are not in this set — they have one canonical URL.
 */
const PATH_LOCALE_HUBS = new Set(["faq", "glossary", "contents", "paths", "download", "labs"]);

export interface LangQuerySplit {
  /** True when a `lang` query key was present (any value, including empty). */
  present: boolean;
  /** `en` or `zh` when the first `lang` value names a locale this site has. */
  locale: Lang | null;
  /** Original query string with every `lang` key removed, including the leading `?`. */
  rest: string;
}

/** Drop every `lang` key. Other keys stay in their original order and encoding. */
export function splitLangQuery(search: string): LangQuerySplit {
  const raw = search.startsWith("?") ? search.slice(1) : search;
  if (!raw) return { present: false, locale: null, rest: "" };

  let present = false;
  let locale: Lang | null = null;
  let sawLocale = false;
  const kept: string[] = [];

  for (const part of raw.split("&")) {
    if (!part) continue;
    const eq = part.indexOf("=");
    const rawKey = eq === -1 ? part : part.slice(0, eq);
    let key = rawKey;
    try {
      key = decodeURIComponent(rawKey.replace(/\+/g, " "));
    } catch {
      key = rawKey;
    }
    if (key !== "lang") {
      kept.push(part);
      continue;
    }
    present = true;
    if (sawLocale) continue;
    sawLocale = true;
    const rawVal = eq === -1 ? "" : part.slice(eq + 1);
    let value = rawVal;
    try {
      value = decodeURIComponent(rawVal.replace(/\+/g, " "));
    } catch {
      value = rawVal;
    }
    const normalized = value.trim().toLowerCase();
    if (normalized === "en" || normalized === "zh") locale = normalized;
  }

  return { present, locale, rest: kept.length ? `?${kept.join("&")}` : "" };
}

function normalizePath(pathname: string): string {
  const path = pathname.split("?")[0] || "/";
  if (path.length > 1 && path.endsWith("/")) return path.slice(0, -1);
  return path || "/";
}

function hubOf(path: string): string | null {
  const m = path.match(/^\/(?:zh\/)?([^/]+)$/);
  if (!m || !PATH_LOCALE_HUBS.has(m[1])) return null;
  return m[1];
}

function chapterOf(path: string): { lang: Lang; num: string } | null {
  const m = path.match(/^\/(en|zh)\/([^/]+)$/);
  if (!m || m[2].includes(".")) return null;
  const num = resolveChapterParam(m[2]);
  if (!num) return null;
  return { lang: m[1] as Lang, num };
}

/**
 * Clean path for `target` on a page that has a path locale, or null when this
 * pathname has only one public URL (support, community, problems,
 * changelog, a lab simulator, and anything else without an /en or /zh twin).
 */
export function alternateLangHref(pathname: string, target: Lang): string | null {
  const path = normalizePath(pathname);
  if (path === "/" || path === "/zh") return target === "zh" ? "/zh" : "/";
  const hub = hubOf(path);
  if (hub) return target === "zh" ? `/zh/${hub}` : `/${hub}`;
  const chapter = chapterOf(path);
  if (chapter) return chapterHref(target, chapter.num);
  return null;
}

/**
 * Single-hop destination when the request carries `lang` or a trailing slash.
 * Returns null when the URL should be served as-is. The result never contains
 * a `lang` key; unrelated query parameters stay in their original order.
 */
export function langParamRedirect(pathname: string, search: string): string | null {
  const path = normalizePath(pathname);
  const queryOf = (value: string) =>
    value.startsWith("?") || value === "" ? value : `?${value}`;
  // Static and API paths keep their query. A trailing slash still folds away,
  // which is the redirect Next used to emit for every non-file path.
  if (pathname.startsWith("/_next") || pathname.startsWith("/api")) {
    if (!(pathname.length > 1 && pathname.endsWith("/"))) return null;
    return `${path}${queryOf(search)}`;
  }
  const { present, locale, rest } = splitLangQuery(search);
  // A trailing slash is folded into this same redirect. Next would otherwise
  // 308 the slash first and forward `lang`, which is a second hop.
  const hadTrailingSlash = pathname.length > 1 && pathname.endsWith("/");
  if (!present && !hadTrailingSlash) return null;

  let destPath = path;
  if (present) {
    const hub = hubOf(path);
    if (hub) {
      if (locale === "zh") destPath = `/zh/${hub}`;
      else if (locale === "en") destPath = `/${hub}`;
    } else if (path === "/" || path === "/zh") {
      if (locale === "zh") destPath = "/zh";
      else if (locale === "en") destPath = "/";
    } else {
      const chapter = chapterOf(path);
      if (chapter) destPath = chapterHref(locale ?? chapter.lang, chapter.num);
    }
  }

  const query = present ? rest : queryOf(search);
  const dest = `${destPath}${query}`;
  const current = `${pathname}${queryOf(search)}`;
  return dest === current ? null : dest;
}

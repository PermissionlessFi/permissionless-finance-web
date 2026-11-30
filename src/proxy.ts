import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { langParamRedirect } from "@/lib/lang-url";

/**
 * `?lang=` is not a public URL. next.config redirects always forward the
 * original query string, so they cannot drop `lang` and keep unrelated
 * parameters without looping. This proxy deletes `lang` and 308s once.
 * It also folds a trailing slash into that same response: Next's built-in
 * slash redirect runs before the proxy and would otherwise add a hop.
 */
export function proxy(request: NextRequest) {
  const dest = langParamRedirect(request.nextUrl.pathname, request.nextUrl.search);
  if (!dest) return NextResponse.next();
  // A plain URL, not NextURL: NextURL reapplies the request's trailing slash
  // and would redirect `/glossary/` to itself.
  return NextResponse.redirect(new URL(dest, request.url), 308);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

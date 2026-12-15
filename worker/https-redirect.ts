import { isProductionHost } from "../app/is-production-host.ts";

/**
 * The permanent redirect for a plain http request to the production host, or null for anything else.
 * Without it http://spanish-quizz.es/ answers 200 with the same page as https, which Search Console
 * reports as "Duplicate without user-selected canonical". Preview (workers.dev) and local hosts are left alone.
 */
export const httpsRedirect = (request: Request): Response | null => {
  const url = new URL(request.url);
  if (url.protocol !== "http:" || !isProductionHost(url.host)) return null;
  url.protocol = "https:";
  url.port = "";
  return new Response(null, { status: 301, headers: { location: url.toString() } });
};

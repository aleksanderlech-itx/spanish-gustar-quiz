/**
 * Whether the home Board shows for this location: the home route without a legacy `?quiz=` link or a
 * `?play=1` round. Shared by the layout's lazy gate and the Board itself, so the Board's code is only
 * loaded where it can show.
 */
export const isBoardRoute = (pathname: string | null, params: { has: (name: string) => boolean; get: (name: string) => string | null }): boolean =>
  pathname === "/" && !params.has("quiz") && params.get("play") !== "1";

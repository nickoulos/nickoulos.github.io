/** Viewport width (px) at or below which the OS switches to touch-friendly mode.
 *  Equals Tailwind's default `sm` breakpoint (40rem), so CSS `sm:` utilities and
 *  this JS predicate agree. */
export const MOBILE_MAX_WIDTH = 640;

/** Pure predicate: is the given viewport width in mobile/touch range? */
export function isMobileWidth(width: number): boolean {
  return width <= MOBILE_MAX_WIDTH;
}

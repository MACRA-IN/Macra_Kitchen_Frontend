/**
 * Enterprise Viewport Breakpoint Tokens
 */

export const BREAKPOINTS = {
  mobile: 768,
  desktop: 992,
  wide: 1200,
};

export function getIsDesktop(width) {
  return width >= BREAKPOINTS.desktop;
}

export default BREAKPOINTS;

/**
 * Enterprise Viewport Breakpoint Tokens
 */
import { useWindowDimensions } from "react-native";

export const BREAKPOINTS = {
  phone: 600,
  mobile: 768,
  desktop: 992,
  wide: 1200,
};

export function getIsDesktop(width) {
  return width >= BREAKPOINTS.desktop;
}

/**
 * Shared responsive flags so every screen switches layout at the same widths.
 * isPhone   < 600   (single column, compact cards, stacked actions)
 * isMobile  < 768   (tables become cards)
 * isDesktop >= 992
 */
export function useBreakpoint() {
  const { width, height } = useWindowDimensions();
  return {
    width,
    height,
    isPhone: width < BREAKPOINTS.phone,
    isMobile: width < BREAKPOINTS.mobile,
    isTablet: width >= BREAKPOINTS.mobile && width < BREAKPOINTS.desktop,
    isDesktop: width >= BREAKPOINTS.desktop,
  };
}

export default BREAKPOINTS;

import { useEffect, useState } from "react";
import { Platform } from "react-native";

/**
 * Height and top offset of the part of the page the user can actually see (web only).
 * When the on-screen keyboard opens, the visual viewport shrinks even on iOS, where the layout
 * viewport and 100dvh do not; sizing overlays to it keeps their Save/Cancel buttons on screen.
 * Returns null on native, or when the browser has no visualViewport.
 */
export default function useVisualViewport(active = true) {
  const [viewport, setViewport] = useState(null);

  useEffect(() => {
    if (
      !active ||
      Platform.OS !== "web" ||
      typeof window === "undefined" ||
      !window.visualViewport
    ) {
      return undefined;
    }
    const vv = window.visualViewport;
    const update = () =>
      setViewport({ height: Math.round(vv.height), offsetTop: Math.round(vv.offsetTop) });
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, [active]);

  return viewport;
}

import { Platform } from "react-native";

/**
 * Enterprise Micro-animations & Smooth Transitions
 * Injects refined CSS transitions, card hover elevation, landing entrance keyframes,
 * modal spring pop-ins, and backdrop blurs into the web document.
 */
export function injectGlobalWebStyles() {
  if (Platform.OS !== "web" || typeof document === "undefined") return;

  // Inter (the Macra brand typeface); falls back to the system UI font until it loads.
  if (!document.getElementById("macra-inter-font")) {
    const preconnect = document.createElement("link");
    preconnect.rel = "preconnect";
    preconnect.href = "https://fonts.gstatic.com";
    preconnect.crossOrigin = "anonymous";
    document.head.appendChild(preconnect);
    const font = document.createElement("link");
    font.id = "macra-inter-font";
    font.rel = "stylesheet";
    font.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap";
    document.head.appendChild(font);
  }

  const styleId = "macra-enterprise-transitions";
  if (document.getElementById(styleId)) return;

  const style = document.createElement("style");
  style.id = styleId;
  style.textContent = `
    /* === ACCESSIBILITY: honour reduced-motion preferences === */
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
      }
    }

    /* === FULL-PAGE VIEWPORT RESET === */
    html, body, #root {
      width: 100% !important;
      height: 100% !important;
      min-height: 100vh !important;
      min-height: 100dvh !important;
      margin: 0 !important;
      padding: 0 !important;
      overflow-x: hidden;
      background-color: #FFFBFC;
    }

    /* === PHONES & TABLETS (desktop is unchanged) === */
    @media (max-width: 1023px), (pointer: coarse) {
      /* 16px stops iOS Safari zooming into a field on focus. */
      input, textarea, select {
        font-size: 16px !important;
      }
      /* 44px fields: a bare input grows itself; a search box (icon + input) grows its wrapper. */
      input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="file"]) {
        min-height: 44px;
      }
      div:has(> input):has(> svg, > div) {
        min-height: 44px;
      }
      div:has(> input):has(> svg, > div) > input {
        min-height: 0;
      }
      /* Minimum 44px touch targets for buttons, tabs, chips and pressable rows. */
      /* RN-Web renders a Pressable without an accessibilityRole as a focusable div (tabindex=0). */
      button, [role="button"], [role="tab"], [role="checkbox"], [role="switch"], [role="link"], a[href],
      div[tabindex="0"] {
        min-height: 44px;
        min-width: 44px;
      }
    }

    /* === ROOT LANDING & SMOOTH ENTRANCES === */
    @keyframes macraAppLanding {
      0% {
        opacity: 0;
        transform: translateY(8px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes macraScreenFadeSlide {
      0% {
        opacity: 0;
        transform: translateY(10px) scale(0.995);
      }
      100% {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    @keyframes macraHeaderDrop {
      0% {
        opacity: 0;
        transform: translateY(-8px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes macraSidebarGlide {
      0% {
        opacity: 0;
        transform: translateX(-10px);
      }
      100% {
        opacity: 1;
        transform: translateX(0);
      }
    }

    @keyframes macraModalFadeIn {
      0% {
        opacity: 0;
        backdrop-filter: blur(0px);
      }
      100% {
        opacity: 1;
        backdrop-filter: blur(8px);
      }
    }

    @keyframes macraModalPop {
      0% {
        opacity: 0;
        transform: scale(0.94) translateY(12px);
      }
      100% {
        opacity: 1;
        transform: scale(1) translateY(0);
      }
    }


    /* === GLOBAL ACCELERATED TRANSITIONS === */
    * {
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    /* === INTERACTIVE CARDS & HOVER STATES === */
    [role="summary"], .macra-hover-card {
      transition: box-shadow 0.16s cubic-bezier(0.22, 1, 0.36, 1),
                  border-color 0.16s ease,
                  background-color 0.16s ease !important;
      cursor: pointer;
    }

    [role="summary"]:hover, .macra-hover-card:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05) !important;
      border-color: #FFCAE4 !important;
    }

    /* === BUTTONS MICRO-INTERACTIONS === */
    [role="button"], button {
      transition: filter 0.15s cubic-bezier(0.22, 1, 0.36, 1),
                  background-color 0.15s ease,
                  border-color 0.15s ease !important;
      cursor: pointer;
    }

    [role="button"]:hover:not([aria-disabled="true"]):not(:disabled),
    button:hover:not(:disabled) {
      filter: brightness(1.02);
    }

    [role="button"]:active:not([aria-disabled="true"]):not(:disabled),
    button:active:not(:disabled) {
      transform: scale(0.98);
      filter: brightness(0.97);
    }

    /* === SIDEBAR NAVIGATION ITEMS === */
    [role="tab"] {
      transition: background-color 0.15s cubic-bezier(0.22, 1, 0.36, 1),
                  color 0.15s ease !important;
      cursor: pointer;
    }

    [role="tab"]:hover:not([aria-selected="true"]) {
      background-color: #FFF0F5 !important;
    }

    /* === TABLE ROW HOVER HIGHLIGHTS === */
    .macra-table-row {
      transition: background-color 0.15s ease !important;
    }

    .macra-table-row:hover {
      background-color: #FFF7FA !important;
    }

    /* === FORM INPUT FOCUS === */
    input, textarea, select {
      transition: border-color 0.15s cubic-bezier(0.22, 1, 0.36, 1),
                  box-shadow 0.15s cubic-bezier(0.22, 1, 0.36, 1),
                  background-color 0.15s ease !important;
      outline: none !important;
    }

    input:focus, textarea:focus, select:focus,
    input:focus-visible, textarea:focus-visible, select:focus-visible {
      box-shadow: none !important;
      outline: none !important;
    }

    input:-webkit-autofill,
    input:-webkit-autofill:hover,
    input:-webkit-autofill:focus,
    textarea:-webkit-autofill,
    textarea:-webkit-autofill:hover,
    textarea:-webkit-autofill:focus {
      -webkit-box-shadow: 0 0 0 1000px #FFFFFF inset !important;
      box-shadow: 0 0 0 1000px #FFFFFF inset !important;
      -webkit-text-fill-color: inherit !important;
      transition: background-color 5000s ease-in-out 0s;
    }

    /* === FILTER PILLS & TABS === */
    .filter-pill {
      transition: background-color 0.15s cubic-bezier(0.22, 1, 0.36, 1),
                  border-color 0.15s ease !important;
      cursor: pointer;
    }

    .filter-pill:hover {
      border-color: #FFCAE4 !important;
      background-color: #FFF0F6 !important;
    }

    /* === SLEEK CUSTOM SCROLLBARS === */
    ::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }

    ::-webkit-scrollbar-track {
      background: transparent;
    }

    ::-webkit-scrollbar-thumb {
      background: #FFCAE4;
      border-radius: 9999px;
      transition: background-color 0.15s ease;
    }

    ::-webkit-scrollbar-thumb:hover {
      background: #FF2B85;
    }
  `;

  document.head.appendChild(style);
}

import { Platform } from "react-native";

/**
 * Enterprise Micro-animations & Smooth Transitions
 * Injects refined CSS transitions, card hover elevation, landing entrance keyframes,
 * modal spring pop-ins, and backdrop blurs into the web document.
 */
export function injectGlobalWebStyles() {
  if (Platform.OS !== "web" || typeof document === "undefined") return;

  const styleId = "macra-enterprise-transitions";
  if (document.getElementById(styleId)) return;

  const style = document.createElement("style");
  style.id = styleId;
  style.textContent = `
    /* === FULL-PAGE VIEWPORT RESET === */
    html, body, #root {
      width: 100% !important;
      height: 100% !important;
      min-height: 100vh !important;
      margin: 0 !important;
      padding: 0 !important;
      overflow-x: hidden;
      background-color: #FFFBFC;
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

    @keyframes macraPulseGlow {
      0%, 100% {
        box-shadow: 0 0 0 0 rgba(255, 43, 133, 0.2);
      }
      50% {
        box-shadow: 0 0 0 6px rgba(255, 43, 133, 0);
      }
    }

    /* === GLOBAL ACCELERATED TRANSITIONS === */
    * {
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    /* === INTERACTIVE CARDS & HOVER LIFTS === */
    [role="summary"], .macra-hover-card {
      transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1),
                  box-shadow 0.25s cubic-bezier(0.16, 1, 0.3, 1),
                  border-color 0.2s ease,
                  background-color 0.2s ease !important;
      cursor: pointer;
    }

    [role="summary"]:hover, .macra-hover-card:hover {
      transform: translateY(-3px) !important;
      box-shadow: 0 12px 24px -6px rgba(255, 43, 133, 0.12),
                  0 6px 10px -4px rgba(0, 0, 0, 0.04) !important;
      border-color: #FFCAE4 !important;
    }

    /* === BUTTONS MICRO-INTERACTIONS === */
    [role="button"], button {
      transition: transform 0.18s cubic-bezier(0.16, 1, 0.3, 1),
                  box-shadow 0.18s cubic-bezier(0.16, 1, 0.3, 1),
                  filter 0.18s ease,
                  background-color 0.18s ease !important;
      cursor: pointer;
    }

    [role="button"]:hover:not([aria-disabled="true"]):not(:disabled),
    button:hover:not(:disabled) {
      transform: translateY(-1px);
      filter: brightness(1.03);
    }

    [role="button"]:active:not([aria-disabled="true"]):not(:disabled),
    button:active:not(:disabled) {
      transform: scale(0.97) translateY(0);
      filter: brightness(0.96);
    }

    /* === SIDEBAR NAVIGATION ITEMS === */
    [role="tab"] {
      transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1),
                  background-color 0.18s ease,
                  color 0.18s ease !important;
      cursor: pointer;
    }

    [role="tab"]:hover:not([aria-selected="true"]) {
      transform: translateX(4px) !important;
      background-color: #FFF0F5 !important;
    }

    /* === TABLE ROW HOVER HIGHLIGHTS === */
    .macra-table-row {
      transition: background-color 0.15s ease, transform 0.15s ease !important;
    }

    .macra-table-row:hover {
      background-color: #FFF7FA !important;
    }

    /* === FORM INPUT FOCUS GLOW === */
    input, textarea, select {
      transition: border-color 0.2s cubic-bezier(0.16, 1, 0.3, 1),
                  box-shadow 0.2s cubic-bezier(0.16, 1, 0.3, 1),
                  background-color 0.2s ease !important;
    }

    input:focus, textarea:focus, select:focus {
      border-color: #FF2B85 !important;
      box-shadow: 0 0 0 3px rgba(255, 43, 133, 0.15) !important;
      outline: none !important;
    }

    /* === FILTER PILLS & TABS === */
    .filter-pill {
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1) !important;
      cursor: pointer;
    }

    .filter-pill:hover {
      border-color: #FFCAE4 !important;
      background-color: #FFF0F6 !important;
    }

    /* === SLEEK CUSTOM SCROLLBARS === */
    ::-webkit-scrollbar {
      width: 7px;
      height: 7px;
    }

    ::-webkit-scrollbar-track {
      background: transparent;
    }

    ::-webkit-scrollbar-thumb {
      background: #FFCAE4;
      border-radius: 9999px;
      transition: background-color 0.2s ease;
    }

    ::-webkit-scrollbar-thumb:hover {
      background: #FF2B85;
    }
  `;

  document.head.appendChild(style);
}

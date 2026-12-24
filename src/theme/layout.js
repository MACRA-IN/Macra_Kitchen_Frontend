/**
 * Shared responsive layout tokens.
 *
 * React Native Web gives every View `flexShrink: 0`, so a card or text block in a row never gets
 * narrower than its content and pushes the page sideways, while `flex: 1, minWidth: 0` squeezes
 * every card onto one line. These tokens give items a sensible basis so rows wrap instead:
 * one card per row on phones, two or three on desktop.
 */
export const LAYOUT = {
  // Card in a wrapping grid (stores, recipes): ~1 per row < 640px, 3 per row on a 1000px content area.
  gridItem: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 300,
    minWidth: 0,
  },
  // Larger card (production batches): 1 per row on phones, 2 per row on desktop.
  gridItemWide: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 360,
    minWidth: 0,
  },
  // KPI / metric tile: 2 per row on phones, 4+ per row on desktop.
  kpiItem: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 140,
    minWidth: 0,
  },
  // Search box, filter field or form column in a wrapping row: full width on phones.
  fieldItem: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 240,
    minWidth: 0,
  },
  // Row of buttons or chips that must wrap inside its parent instead of overflowing it.
  wrapRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    flexShrink: 1,
    minWidth: 0,
    maxWidth: "100%",
  },
  // Text block beside actions in a row: may shrink and wrap instead of overflowing.
  shrinkText: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 220,
    minWidth: 0,
  },
};

export default LAYOUT;

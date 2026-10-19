/**
 * Macra Kitchen Enterprise SaaS Design Tokens
 * Clean white, blue, and navy enterprise palette suitable for real kitchen operations.
 */

export const COLORS = {
  // Primary Action & Highlights (Enterprise Blue)
  primary: "#2563EB",
  primaryHover: "#1D4ED8",
  primaryActive: "#1E40AF",
  primaryLight: "#EFF6FF",
  primaryBorder: "#BFDBFE",
  primarySoft: "#DBEAFE",

  // Typography (Dark Navy & Slate)
  textPrimary: "#172B4D",
  textSecondary: "#64748B",
  textMuted: "#94A3B8",
  textInverse: "#FFFFFF",
  textDisabled: "#CBD5E1",

  // Backgrounds
  background: "#F5F7FB",
  surface: "#FFFFFF",
  sidebarBackground: "#F8FAFC",
  surfaceSubtle: "#F8FAFC",
  surfaceHover: "#F1F5F9",
  surfaceActive: "#E2E8F0",

  // Borders & Dividers
  border: "#E2E8F0",
  borderSubtle: "#F1F5F9",
  borderStrong: "#CBD5E1",
  borderFocus: "#2563EB",

  // Meaningful Semantic Statuses (Restrained operational indicators)
  success: "#16A34A",
  successBg: "#F0FDF4",
  successBorder: "#BBF7D0",
  successText: "#15803D",

  warning: "#D97706",
  warningBg: "#FFFBEB",
  warningBorder: "#FDE68A",
  warningText: "#B45309",

  critical: "#DC2626",
  danger: "#DC2626",
  dangerBg: "#FEF2F2",
  dangerBorder: "#FECACA",
  dangerText: "#B91C1C",

  info: "#2563EB",
  infoBg: "#EFF6FF",
  infoBorder: "#BFDBFE",
  infoText: "#1D4ED8",

  neutralStatus: "#64748B",
  neutralStatusBg: "#F1F5F9",
  neutralStatusBorder: "#E2E8F0",
};

export const SHADOWS = {
  none: {},
  sm: {
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 2,
  },
  lg: {
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
};

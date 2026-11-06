import { Platform } from "react-native";

/**
 * Cross-platform pointer cursor helper for interactive elements
 */
export const webCursor = Platform.OS === "web" ? { cursor: "pointer" } : {};

export function getCursor(type = "pointer") {
  return Platform.OS === "web" ? { cursor: type } : {};
}

export default webCursor;

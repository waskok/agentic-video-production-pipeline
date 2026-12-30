/**
 * Shared video resolution constants and light-mode whiteboard palette.
 */
export const BRAND = {
  bgWhite: "#FFFFFF",
  ink: "#1E1E24",
  inkSoft: "#3B3B46",
  accentPink: "#F38BA0",
  accentBurgundy: "#8B324C",
  accentYellow: "#FFD600",
  markers: {
    orange: "#FF7A2F",
    red: "#EF4444",
    blue: "#3B82F6",
    teal: "#14B8A6",
    green: "#22C55E",
    purple: "#8B5CF6",
    amber: "#F59E0B",
  },
} as const;

export const VIDEO = {
  width: 1920,
  height: 1080,
  portraitWidth: 1080,
  portraitHeight: 1920,
  fps: 30,
} as const;

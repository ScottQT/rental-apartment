export const PALETTE_IDS = ["blue", "purple", "emerald", "orange"] as const;
export type PaletteId = (typeof PALETTE_IDS)[number];

export const PALETTE_STORAGE_KEY = "apartment-app-palette";

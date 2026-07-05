const EMOTION_PALETTES: Record<string, string[]> = {
  Hope: ["#FFD97D", "#FFB347", "#FFF3B0", "#F9E79F"],
  Burnout: ["#5C5470", "#352F44", "#B9B4C7", "#DBD8E3"],
  Joy: ["#FFD23F", "#FF9F1C", "#FFE8A3", "#FFC857"],
  Calm: ["#A8DADC", "#457B9D", "#CDE7E7", "#8FBFBF"],
  Anxiety: ["#7B506F", "#B084A5", "#D9B8C4", "#4A314D"],
  Gratitude: ["#E8A87C", "#C38D9E", "#F4D9C6", "#DDA77B"],
  Sadness: ["#4A6FA5", "#6B8CAE", "#A9C6D8", "#2E4A6B"],
  Frustration: ["#C0392B", "#E74C3C", "#F1948A", "#922B21"],
  Peace: ["#B5EAD7", "#C7CEEA", "#E2F0CB", "#9BC9B8"],
  Excitement: ["#FF6B6B", "#FFD93D", "#FF9F45", "#F94144"],
  Grief: ["#3D405B", "#5C6079", "#81829A", "#232544"],
  Contentment: ["#D4E09B", "#A9C46C", "#F6F4D2", "#CBDFBD"],
  Love: ["#E4739A", "#F4A7C3", "#FBD9E4", "#C24E76"],
  Affection: ["#E48AA8", "#F3B6CB", "#FBDDE8", "#C86A8A"],
  Tenderness: ["#EBA6A6", "#F6CACA", "#FBE6E6", "#D98484"],
  Warmth: ["#E8955A", "#F2B885", "#FBE3CE", "#C9723A"],
  Pride: ["#E0A21C", "#F2C94C", "#FBE7A8", "#B87F00"],
  Relief: ["#79C3AF", "#A9D9CB", "#DBF0E8", "#57A38F"],
  Nostalgia: ["#C89B6A", "#E4C49B", "#F4E6D0", "#A87D50"],
  Longing: ["#9A6A7E", "#BF97A9", "#E3CBD5", "#71495B"],
  Loneliness: ["#5B7893", "#8AA5BC", "#C1D2DE", "#3D5568"],
  Fear: ["#3E3A5A", "#5B5680", "#8681A6", "#2A2742"],
  Anger: ["#9E2B25", "#C43D30", "#E07064", "#6E1712"],
  Overwhelm: ["#6A6478", "#918BA4", "#C3BFCF", "#49445A"],
  Curiosity: ["#2FA39B", "#5FC7BF", "#AEE7E1", "#1E7972"],
};

const DEFAULT_PALETTE = ["#B0B0B0", "#D3D3D3", "#8C8C8C", "#E5E5E5"];

// Claude often returns nuanced phrases ("quiet hope", "burnt out") rather than
// the single canonical words in the table. Try an exact match first, then fall
// back to a word/substring match before giving up on the neutral default.
export function getPaletteForEmotion(primaryEmotion: string): string[] {
  const emotion = primaryEmotion?.trim().toLowerCase() ?? "";
  const keys = Object.keys(EMOTION_PALETTES);

  const exact = keys.find((key) => key.toLowerCase() === emotion);
  if (exact) return EMOTION_PALETTES[exact];

  const partial = keys.find((key) => emotion.includes(key.toLowerCase()));
  if (partial) return EMOTION_PALETTES[partial];

  return DEFAULT_PALETTE;
}

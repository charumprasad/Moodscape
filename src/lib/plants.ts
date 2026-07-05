const EMOTION_PLANTS: Record<string, string> = {
  Joy: "🌸",
  Excitement: "🌻",
  Hope: "🌼",
  Gratitude: "🌷",
  Calm: "💧",
  Peace: "🪷",
  Contentment: "🍃",
  Reflection: "🌳",
  Growth: "🌿",
  Anxiety: "🌵",
  Frustration: "🌶️",
  Sadness: "🥀",
  Grief: "🍂",
  Burnout: "🌾",
  Love: "🌹",
  Affection: "🌷",
  Tenderness: "🌸",
  Warmth: "☀️",
  Pride: "🏵️",
  Relief: "🍀",
  Nostalgia: "🌰",
  Longing: "🪻",
  Loneliness: "🪺",
  Fear: "🍄",
  Anger: "🍁",
  Overwhelm: "🌊",
};

const DEFAULT_PLANT = "🌱";

// As with palettes, match nuanced phrases ("quiet calm") against the canonical
// plant keys: exact match first, then a word/substring match, then the sprout.
export function getPlantForEmotion(primaryEmotion: string): string {
  const emotion = primaryEmotion?.trim().toLowerCase() ?? "";
  const keys = Object.keys(EMOTION_PLANTS);

  const exact = keys.find((key) => key.toLowerCase() === emotion);
  if (exact) return EMOTION_PLANTS[exact];

  const partial = keys.find((key) => emotion.includes(key.toLowerCase()));
  if (partial) return EMOTION_PLANTS[partial];

  return DEFAULT_PLANT;
}

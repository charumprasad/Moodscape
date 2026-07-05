export type Energy = "Low" | "Medium" | "High";

export interface EmotionExtraction {
  primaryEmotion: string;
  secondaryEmotion: string;
  energy: Energy;
  tone: string;
  themes: string[];
  reflectionPrompt: string;
}

export interface Gratitude {
  id: number;
  text: string;
  timestamp: string;
}

export interface Entry {
  id: number;
  text: string;
  timestamp: string;
  primaryEmotion: string;
  secondaryEmotion: string;
  energy: Energy;
  tone: string;
  themes: string[];
  colorPalette: string[];
  reflectionPrompt: string;
}

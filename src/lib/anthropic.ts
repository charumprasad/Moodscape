import Anthropic from "@anthropic-ai/sdk";
import type { EmotionExtraction, Entry } from "./types";

const MODEL = "claude-sonnet-5";

let client: Anthropic | undefined;

function getClient(): Anthropic {
  if (!client) {
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return client;
}

function extractJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("No JSON object found in Claude response");
  }
  return JSON.parse(text.slice(start, end + 1));
}

const EXTRACTION_SYSTEM_PROMPT = `You are helping a user reflect on a journal entry. Identify emotional themes present in this entry using the user's own language and tone. Do not infer causes, conditions, or add interpretations the user didn't state. Do not make any claims about the user's mental health or wellbeing. Return only valid JSON in this exact schema, nothing else.

{
  "primaryEmotion": "string",
  "secondaryEmotion": "string",
  "energy": "Low | Medium | High",
  "tone": "string",
  "themes": ["string", "string"],
  "reflectionPrompt": "string"
}`;

export async function extractEmotion(
  entryText: string
): Promise<EmotionExtraction> {
  const response = await getClient().messages.create({
    model: MODEL,
    max_tokens: 1024,
    system: EXTRACTION_SYSTEM_PROMPT,
    messages: [{ role: "user", content: entryText }],
  });
  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("Claude did not return a text response");
  }
  return extractJson(textBlock.text) as EmotionExtraction;
}

export async function getCompareToBeforeNudge(
  recentThemes: string[][]
): Promise<string> {
  const themesList = recentThemes.map((themes) => themes.join(", ")).join("; ");
  const prompt = `Here are themes from the user's last three journal entries: ${themesList}. In one short, honest sentence, note any theme that has recurred, using only what's literally present — do not speculate about causes or make claims about the user's state. If nothing clearly recurs, say so simply.`;

  const response = await getClient().messages.create({
    model: MODEL,
    max_tokens: 256,
    messages: [{ role: "user", content: prompt }],
  });
  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("Claude did not return a text response");
  }
  return textBlock.text.trim();
}

export async function getWeeklySummary(entries: Entry[]): Promise<string> {
  const entriesDescription = entries
    .map(
      (e) =>
        `Entry on ${e.timestamp}: "${e.text}" (themes: ${e.themes.join(", ")})`
    )
    .join("\n");
  const prompt = `Here are the user's journal entries from the past week: ${entriesDescription}. Summarize recurring themes and any shift in tone across the week. Describe only what is literally present in the entries — do not infer the user's mental or emotional condition beyond their own words. Keep it to 3-4 sentences.`;

  const response = await getClient().messages.create({
    model: MODEL,
    max_tokens: 512,
    messages: [{ role: "user", content: prompt }],
  });
  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("Claude did not return a text response");
  }
  return textBlock.text.trim();
}

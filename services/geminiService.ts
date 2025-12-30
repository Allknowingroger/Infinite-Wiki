/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import {GoogleGenAI} from '@google/genai';

if (!process.env.API_KEY) {
  console.error('API_KEY environment variable is not set.');
}

const ai = new GoogleGenAI({apiKey: process.env.API_KEY!});
const artModelName = 'gemini-2.5-flash';
const textModelName = 'gemini-2.5-flash-lite';

export interface AsciiArtData {
  art: string;
  text?: string;
}

/**
 * Streams a definition and related topics for a given term.
 * Includes a special marker [RELATED] to separate the two.
 */
export async function* streamDefinition(
  topic: string,
): AsyncGenerator<string, void, undefined> {
  if (!process.env.API_KEY) {
    yield 'Error: API_KEY is not configured.';
    return;
  }

  const prompt = `Provide a detailed, multi-paragraph encyclopedia entry for "${topic}". 
Aim for a comprehensive explanation across 2 to 3 paragraphs. 
Use a scholarly, informative, and neutral tone.

After the full entry, add a list of 4 highly relevant single-word or two-word concepts that a user might want to explore next.
Format the related concepts exactly like this at the very end:
[RELATED] concept1, concept2, concept3, concept4

The content should be text-only (no markdown, no bolding). Use double newlines to separate paragraphs.`;

  try {
    const response = await ai.models.generateContentStream({
      model: textModelName,
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 },
      },
    });

    for await (const chunk of response) {
      if (chunk.text) {
        yield chunk.text;
      }
    }
  } catch (error) {
    console.error('Error streaming from Gemini:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    yield `Error: ${errorMessage}`;
    throw new Error(errorMessage);
  }
}

export async function generateAsciiArt(topic: string): Promise<AsciiArtData> {
  const artPromptPart = `1. "art": minimalist ASCII visualization of "${topic}":
  - Use characters: │─┌┐└┘├┤┬┴┼►◄▲▼○●◐◑░▒▓█▀▄■□▪▫★☆♦♠♣♥
  - Represent the core essence of the word.
  - Max width 60 chars.`;

  const prompt = `For "${topic}", create a JSON object with one key: "art".
${artPromptPart}
Return ONLY raw JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: artModelName,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        thinkingConfig: { thinkingBudget: 0 },
      },
    });

    let jsonStr = response.text.trim();
    const fenceRegex = /^```(?:json)?\s*\n?(.*?)\n?\s*```$/s;
    const match = jsonStr.match(fenceRegex);
    if (match && match[1]) jsonStr = match[1].trim();

    const parsedData = JSON.parse(jsonStr) as AsciiArtData;
    return { art: parsedData.art };
  } catch (error) {
    console.error('ASCII Art Error:', error);
    return { art: `[ ${topic.toUpperCase()} ]` };
  }
}

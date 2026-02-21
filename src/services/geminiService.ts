import { GoogleGenAI } from "@google/genai";

export async function reviewMergeRequest(mrTitle: string, mrDescription: string, diffs: any[]) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  // Format diffs for the prompt
  const formattedDiffs = diffs.map(d => `File: ${d.new_path}\nDiff:\n${d.diff}`).join("\n\n");

  const prompt = `
You are an expert software engineer performing a code review on a GitLab Merge Request.
Your goal is to provide a high-quality, professional, and supportive review.

MR Title: ${mrTitle}
MR Description: ${mrDescription}

Code Changes:
${formattedDiffs}

Please provide the following:
1. A bulleted summary describing the changes.
2. A detailed review of the code changes, specifically looking for:
   - Potential bugs or edge cases.
   - Invalid or inefficient logic.
   - General code quality improvements (readability, maintainability, best practices).

Tone: Professional but supportive.
Focus: Code logic and correctness.
`;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: prompt,
    config: {
      temperature: 0.1,
    },
  });

  return response.text;
}

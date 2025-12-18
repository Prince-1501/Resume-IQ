import OpenAI from "openai";
import pLimit from "p-limit";
import pRetry, { AbortError } from "p-retry";
import type { ResumeAnalysisResult } from "@shared/schema";

// This is using Replit's AI Integrations service, which provides OpenAI-compatible API access without requiring your own OpenAI API key.
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
});

function isRateLimitError(error: any): boolean {
  const errorMsg = error?.message || String(error);
  return (
    errorMsg.includes("429") ||
    errorMsg.includes("RATELIMIT_EXCEEDED") ||
    errorMsg.toLowerCase().includes("quota") ||
    errorMsg.toLowerCase().includes("rate limit")
  );
}

export async function analyzeResume(
  resumeText: string,
  jobRole?: string
): Promise<ResumeAnalysisResult> {
  const roleContext = jobRole
    ? `The candidate is applying for a ${jobRole} position.`
    : "Evaluate the resume using general best practices for any job application.";

  const prompt = `You are an expert resume analyst and career coach. Analyze the following resume and provide a detailed evaluation.

${roleContext}

Resume Content:
${resumeText}

Provide your analysis in the following JSON format:
{
  "score": <number from 0-100>,
  "strengths": [<array of 3-5 specific strengths found in the resume>],
  "missingSkills": [<array of 3-5 skills or sections that are missing or weak>],
  "suggestions": [<array of 4-6 specific, actionable improvement suggestions>],
  "atsFeedback": [<array of 3-4 ATS optimization tips specific to this resume>],
  "overallSummary": "<2-3 sentence summary of the resume quality and main recommendations>"
}

Be specific and reference actual content from the resume when possible. Focus on actionable feedback.`;

  const result = await pRetry(
    async () => {
      try {
        const response = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            {
              role: "system",
              content: "You are an expert resume analyst. Always respond with valid JSON only, no additional text."
            },
            {
              role: "user",
              content: prompt
            }
          ],
          response_format: { type: "json_object" },
          max_tokens: 2048,
        });

        console.log("OpenAI response:", JSON.stringify(response, null, 2));

        const content = response.choices[0]?.message?.content;
        if (!content) {
          console.error("Empty content from AI. Full response:", response);
          throw new Error("No response from AI");
        }

        const analysis = JSON.parse(content) as ResumeAnalysisResult;
        
        // Validate the response structure
        if (
          typeof analysis.score !== "number" ||
          !Array.isArray(analysis.strengths) ||
          !Array.isArray(analysis.missingSkills) ||
          !Array.isArray(analysis.suggestions) ||
          !Array.isArray(analysis.atsFeedback) ||
          typeof analysis.overallSummary !== "string"
        ) {
          throw new Error("Invalid response structure from AI");
        }

        return analysis;
      } catch (error: any) {
        if (isRateLimitError(error)) {
          throw error; // Rethrow to trigger p-retry
        }
        throw new AbortError(error);
      }
    },
    {
      retries: 5,
      minTimeout: 2000,
      maxTimeout: 30000,
      factor: 2,
    }
  );

  return result;
}

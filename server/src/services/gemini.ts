import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';
import { GeminiAnalysisResult, FeedbackPoint } from '../types';
import { SWING_ANALYSIS_PROMPT, SWING_ANALYSIS_SYSTEM_INSTRUCTION } from '../prompts/swingAnalysis';
import { logger } from './logger';

let genAI: GoogleGenerativeAI | null = null;
let model: GenerativeModel | null = null;

export function initializeGemini(apiKey: string): void {
  genAI = new GoogleGenerativeAI(apiKey);
  model = genAI.getGenerativeModel({
    model: 'gemini-2.0-flash',
    systemInstruction: SWING_ANALYSIS_SYSTEM_INSTRUCTION,
  });
  logger.info('Gemini client initialized');
}

export function getGeminiModel(): GenerativeModel {
  if (!model) {
    throw new Error('Gemini client not initialized. Call initializeGemini first.');
  }
  return model;
}

export async function analyzeSwingVideo(
  videoBase64: string,
  mimeType: string = 'video/mp4'
): Promise<GeminiAnalysisResult> {
  const geminiModel = getGeminiModel();

  logger.info('Sending video to Gemini for analysis', {
    mimeType,
    videoSizeBytes: Math.round((videoBase64.length * 3) / 4), // Approximate decoded size
  });

  const result = await geminiModel.generateContent([
    {
      inlineData: {
        mimeType,
        data: videoBase64,
      },
    },
    { text: SWING_ANALYSIS_PROMPT },
  ]);

  const response = result.response;
  const text = response.text();

  logger.debug('Received response from Gemini', { responseLength: text.length });

  return parseGeminiResponse(text);
}

export function parseGeminiResponse(responseText: string): GeminiAnalysisResult {
  // Clean up the response - remove markdown code blocks if present
  let cleanedText = responseText.trim();

  // Remove ```json and ``` markers if present
  if (cleanedText.startsWith('```json')) {
    cleanedText = cleanedText.slice(7);
  } else if (cleanedText.startsWith('```')) {
    cleanedText = cleanedText.slice(3);
  }

  if (cleanedText.endsWith('```')) {
    cleanedText = cleanedText.slice(0, -3);
  }

  cleanedText = cleanedText.trim();

  try {
    const parsed = JSON.parse(cleanedText);

    // Validate the structure
    if (typeof parsed.overallScore !== 'number' || parsed.overallScore < 1 || parsed.overallScore > 10) {
      throw new Error('Invalid overallScore: must be a number between 1 and 10');
    }

    if (!Array.isArray(parsed.feedback)) {
      throw new Error('Invalid feedback: must be an array');
    }

    if (typeof parsed.summary !== 'string' || parsed.summary.length === 0) {
      throw new Error('Invalid summary: must be a non-empty string');
    }

    // Validate each feedback point
    const validCategories = ['grip', 'stance', 'backswing', 'downswing', 'impact', 'follow-through', 'general'];
    const validSeverities = ['positive', 'suggestion', 'correction'];

    const validatedFeedback: FeedbackPoint[] = parsed.feedback.map((item: unknown, index: number) => {
      const fb = item as Record<string, unknown>;

      if (!validCategories.includes(fb.category as string)) {
        throw new Error(`Invalid category at feedback[${index}]: ${fb.category}`);
      }

      if (!validSeverities.includes(fb.severity as string)) {
        throw new Error(`Invalid severity at feedback[${index}]: ${fb.severity}`);
      }

      if (typeof fb.message !== 'string' || (fb.message as string).length === 0) {
        throw new Error(`Invalid message at feedback[${index}]: must be a non-empty string`);
      }

      return {
        category: fb.category as FeedbackPoint['category'],
        message: fb.message as string,
        severity: fb.severity as FeedbackPoint['severity'],
      };
    });

    return {
      overallScore: parsed.overallScore,
      feedback: validatedFeedback,
      summary: parsed.summary,
    };
  } catch (error) {
    logger.error('Failed to parse Gemini response', {
      error: error instanceof Error ? error.message : 'Unknown error',
      responseText: cleanedText.substring(0, 500),
    });
    throw new Error(`Failed to parse Gemini response: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

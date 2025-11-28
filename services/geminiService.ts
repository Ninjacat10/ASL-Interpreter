import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini Client
// Prefer common environment variable names so it works in multiple setups
const GEMINI_KEY = process.env.GEMINI_API_KEY ?? process.env.GOOGLE_API_KEY ?? process.env.API_KEY;
const ai = new GoogleGenAI({ apiKey: GEMINI_KEY });

/**
 * Analyzes a base64 image of a hand sign and returns the ASL letter.
 */
export const identifyASLSign = async (base64Image: string): Promise<{ letter: string; confidence: number }> => {
  try {
    // Remove header if present (data:image/jpeg;base64,)
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");

    // Use gemini-2.5-flash for multimodal vision tasks (image analysis).
    // gemini-2.5-flash-image is for image GENERATION, not analysis.
    const model = "gemini-2.5-flash";
    
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanBase64
            }
          },
          {
            text: "Analyze this image. If it shows a hand performing an American Sign Language (ASL) alphabet letter, identify the letter. If it is a space gesture or empty hand, return 'SPACE'. If unclear, return 'UNKNOWN'. Return valid JSON."
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            letter: { type: Type.STRING, description: "The identified ASL letter, SPACE, or UNKNOWN" },
            confidence: { type: Type.NUMBER, description: "Confidence score between 0 and 1" }
          },
          required: ["letter", "confidence"]
        }
      }
    });

    // The SDK will usually provide `response.text` for text output.
    // When `response.text` contains JSON (we asked for application/json above), parse it safely.
    const text = response.text ?? '';
    if (!text) throw new Error('No response from Gemini');

    // Try to safely parse a JSON response, fall back to returning UNKNOWN if parsing fails.
    try {
      const parsed = JSON.parse(text);
      // Basic validation of the parsed object
      if (parsed && typeof parsed === 'object' && 'letter' in parsed && 'confidence' in parsed) {
        return parsed as { letter: string; confidence: number };
      }
      // If parsed is not in expected schema, return a safe fallback
      return { letter: 'UNKNOWN', confidence: 0 };
    } catch (e) {
      console.warn('Gemini returned non-JSON text when JSON was requested:', text.slice(0, 200));
      return { letter: 'UNKNOWN', confidence: 0 };
    }
  } catch (error) {
    console.error("Gemini ASL Analysis Error:", error);
    return { letter: "UNKNOWN", confidence: 0 };
  }
};

/**
 * Refines a string of letters into a coherent sentence and speaks it.
 * Uses Gemini to fix grammar/spelling from individual letters.
 */
export const refineSentence = async (rawText: string): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    const response = await ai.models.generateContent({
      model: model,
      // pass a simple text prompt for refinement
      contents: `Correct the following sequence of letters/words converted from ASL into a coherent English sentence. Maintain the meaning but fix spacing and spelling: "${rawText}"`,
    });

    return response.text ?? rawText;
  } catch (error) {
    console.error("Gemini Refinement Error:", error);
    return rawText;
  }
};
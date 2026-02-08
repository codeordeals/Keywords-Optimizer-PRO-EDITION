
import { GoogleGenAI, Type } from "@google/genai";

const getAIClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
};

export const cleanKeywordsAI = async (keywords: string[]): Promise<string[]> => {
  const ai = getAIClient();
  
  const prompt = `
    You are a specialized Keyword Deduplication Engine. 
    Your primary goal is to compare keywords separated by commas and remove ANY repetition or near-repetition.

    User Requirement: "comma sa phala wala or comma ka bad wala ma koi duplication nahi hoo" (No duplication between keywords before or after any comma).

    Specific logic for the user example:
    Input: "comfrt discount code, comfrt promo code, comfrt discount code, comfrt discounts code"
    1. "comfrt discount code" appears twice. Exact match. REMOVE the second one.
    2. "comfrt discounts code" is a character-variation of "comfrt discount code" (plural vs singular). REMOVE one of them.
    3. "comfrt promo code" is unique. KEEP it.

    Final Expected Output: ["comfrt discount code", "comfrt promo code"]

    Current Keywords to process:
    ${keywords.join(', ')}
    
    Strict Cleaning Rules:
    1. ABSOLUTELY NO exact duplicates allowed.
    2. ABSOLUTELY NO near-duplicates allowed (e.g., "discount" vs "discounts", "coupon" vs "coupons"). Pick the most professional version.
    3. Ignore case and extra spaces.
    4. Return the results as a clean JSON array of unique strings.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            cleanedKeywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ['cleanedKeywords']
        }
      }
    });

    const result = JSON.parse(response.text || '{"cleanedKeywords": []}');
    return result.cleanedKeywords;
  } catch (error) {
    console.error("Gemini Cleaning Error:", error);
    // Strict client-side fallback
    const seen = new Set();
    return keywords
      .map(k => k.trim().toLowerCase())
      .filter(k => {
        if (!k || seen.has(k)) return false;
        seen.add(k);
        return true;
      });
  }
};

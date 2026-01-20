import { GoogleGenAI } from "@google/genai";

export interface ImageGenerationResult {
  imageUrl?: string;
  error?: string;
}

export async function generateImageUrlWithGemini(recipeTitle: string): Promise<ImageGenerationResult> {
  try {
    const genai = new GoogleGenAI({ apiKey: process.env.GOOGLE_AI_MEAL_SPINNER || "" });
    const model = genai.models.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `Based on this recipe title: "${recipeTitle}", provide a realistic food photography URL that would represent this dish well. 

Please return ONLY a valid image URL (no additional text) from a reputable source like:
- Unsplash food photography (images.unsplash.com)
- Pexels food photography (images.pexels.com)
- Other high-quality food photography sources

The image should be:
- High resolution (at least 800px wide)
- Professional food photography
- Accurately represent the dish described in the title
- NOT a placeholder or stock photo

Return format: Just the URL, nothing else.`;

    const response = await model.generateContent(prompt);
    const imageUrl = response.response.text()?.trim();

    if (!imageUrl) {
      return { error: 'No image URL generated' };
    }

    // Validate URL format
    try {
      const url = new URL(imageUrl);
      if (!url.protocol.startsWith('http')) {
        return { error: 'Invalid URL protocol' };
      }
      return { imageUrl };
    } catch {
      return { error: 'Invalid URL format' };
    }

  } catch (error) {
    return { 
      error: error instanceof Error ? error.message : 'Unknown error occurred' 
    };
  }
}
import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export class OpenAIService {
  // Moderate content for inappropriate language
  async moderateContent(text: string): Promise<{ isAppropriate: boolean; flagged: boolean }> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: `You are a content moderator for a chat application. Analyze the text for inappropriate content including harassment, hate speech, explicit content, or harmful language. Consider both English and Nepali (Devanagari script) content. Respond with JSON: { "isAppropriate": boolean, "flagged": boolean }`,
          },
          {
            role: "user",
            content: text,
          },
        ],
        response_format: { type: "json_object" },
        max_completion_tokens: 100,
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      return {
        isAppropriate: result.isAppropriate !== false,
        flagged: result.flagged === true,
      };
    } catch (error) {
      console.error("Moderation error:", error);
      // Default to allowing content if moderation fails
      return { isAppropriate: true, flagged: false };
    }
  }

  // Translate text between Nepali and English
  async translateText(
    text: string,
    sourceLang: "nepali" | "english",
    targetLang: "nepali" | "english"
  ): Promise<string> {
    if (sourceLang === targetLang) {
      return text;
    }

    try {
      const langMap = {
        nepali: "Nepali (Devanagari script)",
        english: "English",
      };

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: `You are a translator. Translate the following text from ${langMap[sourceLang]} to ${langMap[targetLang]}. Only respond with the translation, nothing else.`,
          },
          {
            role: "user",
            content: text,
          },
        ],
        max_completion_tokens: 500,
      });

      return response.choices[0].message.content || text;
    } catch (error) {
      console.error("Translation error:", error);
      return text;
    }
  }

  // Detect language of text
  async detectLanguage(text: string): Promise<"nepali" | "english" | "unknown"> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: `Detect if the text is in Nepali (Devanagari script) or English. Respond with JSON: { "language": "nepali" | "english" | "unknown" }`,
          },
          {
            role: "user",
            content: text,
          },
        ],
        response_format: { type: "json_object" },
        max_completion_tokens: 50,
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      return result.language || "unknown";
    } catch (error) {
      console.error("Language detection error:", error);
      return "unknown";
    }
  }
}

export const openaiService = new OpenAIService();

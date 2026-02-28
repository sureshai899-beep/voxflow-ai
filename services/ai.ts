
import { GoogleGenAI, Type } from "@google/genai";
import { AIError, ErrorCode } from "../utils/errors";
import { log } from "../utils/logger";

class AIService {
  async analyzeCallTranscript(transcript: string) {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      throw new AIError("Cognitive Bridge Error: API Key missing.", ErrorCode.UNAUTHORIZED);
    }

    const ai = new GoogleGenAI({ apiKey });

    try {
      log.info("AI: Processing call transcript for semantic insights");

      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: transcript,
        config: {
          systemInstruction: "Act as a world-class speech analyst. Analyze the provided call transcript to extract intent, sentiment shifts, and technical resolution success.",
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              customer_sentiment: { type: Type.STRING, description: "Positive, Neutral, or Frustrated" },
              resolution_achieved: { type: Type.BOOLEAN },
              key_intent_markers: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              confidence_score: { type: Type.NUMBER },
              suggested_agent_adjustment: { type: Type.STRING, description: "Advice for the AI agent to improve next time" }
            },
            required: ["summary", "customer_sentiment", "resolution_achieved", "key_intent_markers", "confidence_score"]
          }
        }
      });

      const text = response.text;
      if (!text) {
        throw new AIError("Inference engine returned zero signal.", ErrorCode.INTERNAL_ERROR);
      }

      return JSON.parse(text);
    } catch (err: any) {
      log.error("AI: Speech Analysis Pipeline Failure", { error: err.message });
      throw new AIError(err.message || "Conversational synthesis failed.", ErrorCode.INTERNAL_ERROR);
    }
  }

  // Fixed: Added missing analyzeHardware method to handle visual diagnostics via Gemini 3 Flash multimodal API
  async analyzeHardware(base64ImageData: string, mimeType: string) {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      throw new AIError("Cognitive Bridge Error: API Key missing.", ErrorCode.UNAUTHORIZED);
    }

    const ai = new GoogleGenAI({ apiKey });

    try {
      log.info("AI: Processing hardware image for semantic insights");

      // Utilizing multimodal capabilities of gemini-3-flash-preview for structured hardware analysis
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [
            {
              inlineData: {
                data: base64ImageData,
                mimeType: mimeType,
              },
            },
            {
              text: "Perform a detailed hardware diagnostic analysis on this image. Identify any visible anomalies, likely hardware issues, and provide structured remediation protocols. Return the results in structured JSON format.",
            },
          ],
        },
        config: {
          systemInstruction: "You are a world-class hardware diagnostic engineer. Your goal is to identify technical failures from imagery and provide actionable repair steps.",
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              likely_issue: { type: Type.STRING },
              confidence: { type: Type.NUMBER },
              operational_integrity: { type: Type.NUMBER },
              anomaly_report: { type: Type.STRING },
              diagnostic_steps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    action: { type: Type.STRING },
                    tools_required: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING }
                    }
                  }
                }
              }
            },
            required: ["likely_issue", "confidence", "operational_integrity", "anomaly_report", "diagnostic_steps"]
          }
        }
      });

      const text = response.text;
      if (!text) {
        throw new AIError("Inference engine returned zero signal.", ErrorCode.INTERNAL_ERROR);
      }

      return JSON.parse(text);
    } catch (err: any) {
      log.error("AI: Hardware Analysis Pipeline Failure", { error: err.message });
      throw new AIError(err.message || "Hardware synthesis failed.", ErrorCode.INTERNAL_ERROR);
    }
  }
  async analyzeAudio(base64AudioData: string, mimeType: string) {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      throw new AIError("Cognitive Bridge Error: API Key missing.", ErrorCode.UNAUTHORIZED);
    }

    const ai = new GoogleGenAI({ apiKey });

    try {
      log.info("AI: Processing audio for semantic insights");

      const response = await ai.models.generateContent({
        model: 'gemini-1.5-flash',
        contents: {
          parts: [
            { inlineData: { data: base64AudioData, mimeType: mimeType } },
            { text: "Analyze this audio call. Return JSON with summary, customer_sentiment, resolution_achieved, key_intent_markers, confidence_score, suggested_agent_adjustment." }
          ]
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              customer_sentiment: { type: Type.STRING },
              resolution_achieved: { type: Type.BOOLEAN },
              key_intent_markers: { type: Type.ARRAY, items: { type: Type.STRING } },
              confidence_score: { type: Type.NUMBER },
              suggested_agent_adjustment: { type: Type.STRING }
            }
          }
        }
      });

      return JSON.parse(response.text || "{}");
    } catch (err: any) {
      log.error("Audio Analysis Failed", err);
      throw err;
    }
  }
}

export const aiService = new AIService();

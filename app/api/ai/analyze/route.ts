import { GoogleGenAI, Type } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Gemini API key is not configured" }, { status: 500 });
    }

    const ai = new GoogleGenAI({ 
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    const { title, content, type } = await req.json();

    if (!content) {
      return NextResponse.json({ error: "Content is required for analysis" }, { status: 400 });
    }

    const prompt = `You are an expert ${type === 'paper' ? 'researcher' : 'data scientist'} and a mentor. 
    Analyze the following ${type === 'paper' ? 'research paper' : 'dataset description/preview'} titled "${title}".
    
    Provide a comprehensive analysis that includes:
    1. A clear high-level summary.
    2. 5-7 key takeaways or structural insights.
    3. Potential applications or projects that could use this ${type}.
    4. 3 thought-provoking questions for the user to consider after reading this ${type}.
    
    CONTENT:
    ${content.substring(0, 30000)} // Limiting to prevent token overflow for now
    
    Return the analysis ONLY as a JSON object with the following structure:
    {
      "summary": "...",
      "takeaways": ["...", "..."],
      "applications": ["...", "..."],
      "questions": ["...", "..."],
      "notebookGuide": {
        "intro": "...",
        "sections": [
          { "title": "...", "content": "..." }
        ]
      }
    }`;

    // Helper for retries with exponential backoff
    const generateWithRetry = async (params: any, retries = 3) => {
      let lastError;
      for (let i = 0; i < retries; i++) {
        try {
          return await ai.models.generateContent(params);
        } catch (error: any) {
          lastError = error;
          const errorMessage = error.message || "";
          const isRetryable = 
            errorMessage.includes("503") || 
            errorMessage.includes("UNAVAILABLE") || 
            errorMessage.includes("high demand") ||
            errorMessage.includes("rate limit");
          
          if (isRetryable && i < retries - 1) {
            const delay = Math.pow(2, i) * 1000;
            await new Promise(resolve => setTimeout(resolve, delay));
            continue;
          }
          throw error;
        }
      }
      throw lastError;
    };

    const result = await generateWithRetry({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            takeaways: { type: Type.ARRAY, items: { type: Type.STRING } },
            applications: { type: Type.ARRAY, items: { type: Type.STRING } },
            questions: { type: Type.ARRAY, items: { type: Type.STRING } },
            notebookGuide: {
              type: Type.OBJECT,
              properties: {
                intro: { type: Type.STRING },
                sections: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      content: { type: Type.STRING }
                    },
                    required: ["title", "content"]
                  }
                }
              },
              required: ["intro", "sections"]
            }
          },
          required: ["summary", "takeaways", "applications", "questions", "notebookGuide"]
        }
      }
    });

    const analysis = JSON.parse(result.text || "{}");
    return NextResponse.json(analysis);

  } catch (error: any) {
    console.error("Analysis Error:", error);
    return NextResponse.json({ error: error.message || "Failed to analyze document" }, { status: 500 });
  }
}
